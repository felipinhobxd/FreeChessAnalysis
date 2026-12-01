import { expectedPointsLoss } from './expected-points-model.js';
import { hasBoundedScore } from './engine-score.js';
import { classifyByLoss } from './move-classification.js';
import { phaseForPosition } from './review-metrics.js';
import { missedOpportunity } from './review-evidence.js';
import { opportunityPattern, patternDetails } from './review-insights.js';
import { moveElapsedTimeDetails, normalizeTimeControl } from './move-timing.js';

const ERROR_CLASSES = new Set(['inaccuracy', 'mistake', 'blunder']);
const playerKey = name => String(name || '').trim().toLowerCase();

function readStoredGame(pgn, ChessClass) {
  try {
    const chess = new ChessClass();
    chess.loadPgn(pgn);
    const headers = chess.getHeaders();
    const moves = chess.history({ verbose: true });
    // Archive IDs can differ when an import includes additional PGN headers.
    const key = JSON.stringify([
      playerKey(headers.White), playerKey(headers.Black), moves[0]?.before ?? chess.fen(),
      moves.map(move => move.from + move.to + (move.promotion || '')),
    ]);
    return { chess, headers, moves, key };
  } catch {
    return null;
  }
}

function monthOf(record, headers) {
  const pgnDate = /^\d{4}\.\d{2}\.\d{2}$/.test(headers.Date || '')
    ? headers.Date.replaceAll('.', '-').slice(0, 7)
    : null;
  if (pgnDate) return pgnDate;
  const date = new Date(Number(record.date));
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 7) : 'unknown';
}

function exactLine(position) {
  const line = position?.lines?.[0];
  return line && !hasBoundedScore(line) && Number.isFinite(line.white) &&
    Number.isFinite(line.value) && Number.isFinite(line.depth) ? line : null;
}

function emptySide() {
  return {
    decisions: 0, errors: 0, inaccuracies: 0, mistakes: 0, blunders: 0,
    forced: 0, unscored: 0, bestMoves: 0,
    phases: { opening: { decisions: 0, errors: 0 }, middlegame: { decisions: 0, errors: 0 }, endgame: { decisions: 0, errors: 0 } },
    patterns: {},
  };
}

function snapshotFromReviewedPath(path) {
  if (!Array.isArray(path) || path.length < 2) return null;
  const sides = { w: emptySide(), b: emptySide() };
  for (let index = 1; index < path.length; index++) {
    const node = path[index];
    if (!node?.move || !node.coach || !node.classification || node.classification === 'theory') continue;
    const side = sides[node.move.color];
    if (!side) continue;
    if (node.forced) { side.forced++; continue; }
    if (!['brilliant', 'great', 'best', 'excellent', 'good', 'inaccuracy', 'mistake', 'blunder', 'chance-lost'].includes(node.classification)) {
      side.unscored++;
      continue;
    }
    side.decisions++;
    if (node.coach.best && node.coach.best === node.move.from + node.move.to + (node.move.promotion || '')) side.bestMoves++;
    const isError = ERROR_CLASSES.has(node.classification) || node.classification === 'chance-lost';
    if (isError) side.errors++;
    if (node.chanceLost) {
      const pattern = opportunityPattern(node.chanceLost);
      if (pattern) side.patterns[pattern] = (side.patterns[pattern] || 0) + 1;
    }
    if (node.classification === 'inaccuracy') side.inaccuracies++;
    if (node.classification === 'mistake') side.mistakes++;
    if (node.classification === 'blunder') side.blunders++;
    const phase = phaseForPosition(node.parent?.fen, index);
    if (side.phases[phase]) {
      side.phases[phase].decisions++;
      if (ERROR_CLASSES.has(node.classification) || node.classification === 'chance-lost') side.phases[phase].errors++;
    }
  }
  return { version: 1, sides };
}

function emptyTimingSide() {
  return {
    errorDecisions: 0,
    otherDecisions: 0,
    errorSeconds: [],
    otherSeconds: [],
  };
}

function evaluateStoredReview(record, { chess, headers, moves }, ChessClass, {
  missedOpportunityFn,
  moveTimingFn,
}) {
  const { positions } = record.analysis;
  if (record.analysis.version !== 2 || record.analysis.scoreBoundsVersion !== 1 ||
      positions.length !== moves.length + 1) return null;
  try {

    const sides = { w: emptySide(), b: emptySide() };
    const patterns = { w: {}, b: {} };
    const patternExamples = { w: {}, b: {} };
    const timingBySide = { w: emptyTimingSide(), b: emptyTimingSide() };
    const timeControl = normalizeTimeControl(headers.TimeControl);
    let elapsed = [];
    try { elapsed = moveTimingFn(moves, chess.getComments(), headers.TimeControl || '') || []; }
    catch { elapsed = []; }
    const unclassifiedTimedMoves = { w: 0, b: 0 };

    for (let index = 0; index < moves.length; index++) {
      const move = moves[index];
      const side = sides[move.color];
      const before = exactLine(positions[index]);
      const after = exactLine(positions[index + 1]);
      if (!before || !after) { side.unscored++; continue; }
      const beforeBoard = new ChessClass(move.before);
      if (beforeBoard.moves().length === 1) { side.forced++; continue; }
      const loss = expectedPointsLoss(before, after, move.color);
      if (!Number.isFinite(loss)) { side.unscored++; continue; }

      const played = move.from + move.to + (move.promotion || '');
      const classification = classifyByLoss({ loss: loss * 100, exactBest: positions[index].best === played });
      const isError = ERROR_CLASSES.has(classification) || classification === 'chance-lost';
      side.decisions++;
      if (positions[index].best === played) side.bestMoves++;
      if (isError) side.errors++;
      if (classification === 'inaccuracy') side.inaccuracies++;
      if (classification === 'mistake') side.mistakes++;
      if (classification === 'blunder') side.blunders++;

      const phase = phaseForPosition(move.before, index + 1);
      if (side.phases[phase]) {
        side.phases[phase].decisions++;
        if (isError) side.phases[phase].errors++;
      }

      const timing = timingBySide[move.color];
      if (timeControl) {
        if (isError) timing.errorDecisions++;
        else timing.otherDecisions++;
        const seconds = elapsed?.[index]?.seconds;
        if (Number.isFinite(seconds) && seconds >= 0 && seconds <= 3600) {
          if (isError) timing.errorSeconds.push(seconds);
          else timing.otherSeconds.push(seconds);
        }
      } else if (Number.isFinite(elapsed?.[index]?.seconds)) {
        // Exact %emt annotations remain usable, but without a comparable
        // TimeControl header they are not mixed with other games.
        unclassifiedTimedMoves[move.color]++;
      }

      if (positions[index].best && positions[index].best !== played && typeof missedOpportunityFn === 'function') {
        let chanceLost = null;
        try {
          chanceLost = missedOpportunityFn(ChessClass, { fen: move.before }, {
            move,
            forced: false,
            coach: {
              before,
              after,
              best: positions[index].best,
              choices: positions[index].lines,
            },
          });
        } catch {
          chanceLost = null;
        }
        const pattern = opportunityPattern(chanceLost);
        if (pattern) {
          patterns[move.color][pattern] = (patterns[move.color][pattern] || 0) + 1;
          const examples = patternExamples[move.color][pattern] || (patternExamples[move.color][pattern] = []);
          if (examples.length === 0 && typeof record.id === 'string' && record.id) {
            examples.push({
              recordId: record.id || null,
              ply: index + 1,
              move: move.san,
              opponent: String(headers[move.color === 'w' ? 'Black' : 'White'] || 'Adversário'),
              date: monthOf(record, headers),
              reason: typeof chanceLost?.reason === 'string' ? chanceLost.reason : '',
            });
          }
        }
      }
    }
    return { sides, patterns, patternExamples, timingBySide, timeControl, unclassifiedTimedMoves };
  } catch {
    return null;
  }
}

function median(values) {
  if (!Array.isArray(values) || !values.length) return null;
  const sorted = [...values].filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function summarizeTiming(group) {
  const errorCoverage = group.errorDecisions ? group.errorSeconds.length / group.errorDecisions : 0;
  const otherCoverage = group.otherDecisions ? group.otherSeconds.length / group.otherDecisions : 0;
  const enoughEvidence = group.timedErrorGames >= 3 && group.timedOtherGames >= 3 &&
    group.errorSeconds.length >= 5 &&
    group.otherSeconds.length >= 10 &&
    errorCoverage >= 0.3 &&
    otherCoverage >= 0.3;
  return {
    timeControl: group.timeControl,
    games: group.games,
    timedErrorGames: group.timedErrorGames,
    timedOtherGames: group.timedOtherGames,
    errorDecisions: group.errorDecisions,
    otherDecisions: group.otherDecisions,
    errorCount: group.errorSeconds.length,
    otherCount: group.otherSeconds.length,
    errorMedian: enoughEvidence ? median(group.errorSeconds) : null,
    otherMedian: enoughEvidence ? median(group.otherSeconds) : null,
    errorCoverage,
    otherCoverage,
    enoughEvidence,
  };
}

export function summarizeCurrentReview(path) {
  return snapshotFromReviewedPath(path);
}

export function summarizePlayerHistory(records, ChessClass, {
  missedOpportunityFn = missedOpportunity,
  moveTimingFn = moveElapsedTimeDetails,
} = {}) {
  const players = new Map();
  const seenGames = new Set();
  let eligibleGames = 0;
  let skippedGames = 0;

  for (const record of records || []) {
    if (!Array.isArray(record?.analysis?.positions) || typeof record.data?.pgn !== 'string') {
      skippedGames++;
      continue;
    }
    const game = readStoredGame(record.data.pgn, ChessClass);
    if (!game || seenGames.has(game.key)) { skippedGames++; continue; }
    const { headers } = game;
    const whiteKey = playerKey(headers.White);
    const blackKey = playerKey(headers.Black);
    if (whiteKey && whiteKey !== '?' && whiteKey === blackKey) { skippedGames++; continue; }

    const derived = evaluateStoredReview(record, game, ChessClass, { missedOpportunityFn, moveTimingFn });
    const storedMetrics = record.metrics?.version === 1 ? record.metrics.sides : null;
    const sides = storedMetrics || derived?.sides;
    if (!sides) { skippedGames++; continue; }

    seenGames.add(game.key);
    eligibleGames++;
    const month = monthOf(record, headers);
    for (const color of ['w', 'b']) {
      const name = String(headers[color === 'w' ? 'White' : 'Black'] || '').trim();
      if (!name || name === '?') continue;
      const key = playerKey(name);
      if (!players.has(key)) players.set(key, {
        name, games: 0, decisions: 0, errors: 0, inaccuracies: 0, mistakes: 0, blunders: 0,
        bestMoves: 0, forced: 0, unscored: 0, months: new Map(),
        patterns: new Map(), timingByControl: new Map(), unclassifiedTimedMoves: 0,
        phases: { opening: { decisions: 0, errors: 0 }, middlegame: { decisions: 0, errors: 0 }, endgame: { decisions: 0, errors: 0 } },
      });
      const player = players.get(key);
      const stats = sides[color];
      if (!stats) continue;
      player.games++;
      for (const field of ['decisions', 'errors', 'inaccuracies', 'mistakes', 'blunders', 'bestMoves', 'forced', 'unscored']) {
        player[field] += Number(stats[field]) || 0;
      }
      for (const phase of ['opening', 'middlegame', 'endgame']) {
        player.phases[phase].decisions += Number(stats.phases?.[phase]?.decisions) || 0;
        player.phases[phase].errors += Number(stats.phases?.[phase]?.errors) || 0;
      }

      for (const [pattern, count] of Object.entries(derived?.patterns[color] || {})) {
        const [example] = derived.patternExamples[color][pattern] || [];
        if (!example) continue;
        const aggregate = player.patterns.get(pattern) || { key: pattern, count: 0, games: 0, examples: [] };
        aggregate.count += count;
        aggregate.games++;
        if (aggregate.examples.length < 3) aggregate.examples.push(example);
        player.patterns.set(pattern, aggregate);
      }

      const timing = derived?.timingBySide[color];
      if (timing && derived.timeControl) {
        const group = player.timingByControl.get(derived.timeControl) || {
          timeControl: derived.timeControl,
          games: 0,
          timedErrorGames: 0,
          timedOtherGames: 0,
          errorDecisions: 0,
          otherDecisions: 0,
          errorSeconds: [],
          otherSeconds: [],
        };
        if (timing.errorSeconds.length || timing.otherSeconds.length) group.games++;
        if (timing.errorSeconds.length) group.timedErrorGames++;
        if (timing.otherSeconds.length) group.timedOtherGames++;
        group.errorDecisions += timing.errorDecisions;
        group.otherDecisions += timing.otherDecisions;
        for (const seconds of timing.errorSeconds) group.errorSeconds.push(seconds);
        for (const seconds of timing.otherSeconds) group.otherSeconds.push(seconds);
        player.timingByControl.set(derived.timeControl, group);
      }
      if (derived && !derived.timeControl) {
        player.unclassifiedTimedMoves += Number(derived.unclassifiedTimedMoves?.[color]) || 0;
      }

      if (!player.months.has(month)) player.months.set(month, { month, decisions: 0, errors: 0, games: 0 });
      const trend = player.months.get(month);
      trend.decisions += Number(stats.decisions) || 0;
      trend.errors += Number(stats.errors) || 0;
      trend.games++;
    }
  }

  const result = [...players.values()].map(player => {
    const enoughEvidence = player.games >= 3 && player.decisions >= 30;
    const patterns = [...player.patterns.values()]
      .filter(item => enoughEvidence && item.games >= 3)
      .map(item => ({
        ...item,
        ...(patternDetails(item.key) || { key: item.key, label: item.key, advice: 'Revise as posições de exemplo antes de tirar uma conclusão.' }),
        confidence: item.games >= 3 && item.count >= 5 ? 'strong' : 'repeated',
      }))
      .sort((a, b) => b.count - a.count || b.games - a.games || a.label.localeCompare(b.label));
    const timing = [...player.timingByControl.values()]
      .map(summarizeTiming)
      .sort((a, b) => b.games - a.games || (b.errorCount + b.otherCount) - (a.errorCount + a.otherCount));
    return {
      ...player,
      patterns,
      timing,
      errorRate: player.decisions ? player.errors / player.decisions : null,
      bestMoveRate: player.decisions ? player.bestMoves / player.decisions : null,
      months: [...player.months.values()].filter(item => item.month !== 'unknown').sort((a, b) => a.month.localeCompare(b.month)).slice(-12)
        .map(item => ({ ...item, errorRate: item.decisions ? item.errors / item.decisions : null })),
    };
  }).sort((a, b) => b.decisions - a.decisions || a.name.localeCompare(b.name));

  return {
    players: result,
    eligibleGames,
    skippedGames,
    enoughEvidence: result.some(player => player.games >= 3 && player.decisions >= 30),
  };
}
