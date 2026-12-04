import { expectedPointsLoss } from './expected-points-model.js';
import { hasBoundedScore } from './engine-score.js';
import { classifyByLoss } from './move-classification.js';
import { phaseForPosition } from './review-metrics.js';

const ERROR_CLASSES = new Set(['inaccuracy', 'mistake', 'blunder']);
const UCI = /^[a-h][1-8][a-h][1-8][qrbn]?$/;

function monthOf(record, headers) {
  const pgnDate = /^\d{4}\.\d{2}\.\d{2}$/.test(headers.Date || '')
    ? headers.Date.replaceAll('.', '-').slice(0, 7)
    : null;
  if (pgnDate) return pgnDate;
  const timestamp = Number(record.date);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString().slice(0, 7) : 'unknown';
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
    side.brilliants ??= 0;
    if (node.classification === 'brilliant') side.brilliants++;
    if (node.coach.best && node.coach.best === node.move.from + node.move.to + (node.move.promotion || '')) side.bestMoves++;
    if (ERROR_CLASSES.has(node.classification) || node.classification === 'chance-lost') side.errors++;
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

function evaluateStoredReview(record, ChessClass) {
  const pgn = record?.data?.pgn;
  const positions = record?.analysis?.positions;
  if (typeof pgn !== 'string' || !Array.isArray(positions)) return null;
  if (record.analysis.version !== 2 || record.analysis.scoreBoundsVersion !== 1) return null;
  try {
    if (typeof ChessClass !== 'function') return null;
    const chess = new ChessClass();
    chess.loadPgn(pgn);
    const headers = chess.getHeaders();
    const moves = chess.history({ verbose: true });
    if (positions.length !== moves.length + 1) return null;
    const sides = { w: emptySide(), b: emptySide() };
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
      side.decisions++;
      if (positions[index].best === played) side.bestMoves++;
      if (ERROR_CLASSES.has(classification)) side.errors++;
      if (classification === 'inaccuracy') side.inaccuracies++;
      if (classification === 'mistake') side.mistakes++;
      if (classification === 'blunder') side.blunders++;
      const phase = phaseForPosition(move.before, index + 1);
      if (side.phases[phase]) {
        side.phases[phase].decisions++;
        if (ERROR_CLASSES.has(classification)) side.phases[phase].errors++;
      }
    }
    return { headers, sides };
  } catch {
    return null;
  }
}

export function summarizeCurrentReview(path) {
  return snapshotFromReviewedPath(path);
}

export function summarizePlayerHistory(records, ChessClass, { username, ownSide = false } = {}) {
  const players = new Map();
  let eligibleGames = 0;
  let skippedGames = 0;

  for (const record of records || []) {
    if (!record?.analysis?.positions || !record.data?.pgn) { skippedGames++; continue; }
    const snapshot = record.metrics?.version === 1 && record.metrics.sides
      ? { headers: (() => { try { const chess = new ChessClass(); chess.loadPgn(record.data.pgn); return chess.getHeaders(); } catch { return {}; } })(), sides: record.metrics.sides }
      : evaluateStoredReview(record, ChessClass);
    if (!snapshot) { skippedGames++; continue; }
    eligibleGames++;
    const headers = snapshot.headers || {};
    const month = monthOf(record, headers);
    for (const color of ['w', 'b']) {
      const name = String(headers[color === 'w' ? 'White' : 'Black'] || (color === 'w' ? 'Brancas' : 'Pretas')).trim();
      if (!name || name === '?') continue;
      const key = name.toLocaleLowerCase();
      const selected = record.data.side;
      if (ownSide && (['w', 'b'].includes(selected) ? selected !== color : !username || key !== username)) continue;
      if (!players.has(key)) players.set(key, {
        name, games: 0, decisions: 0, errors: 0, inaccuracies: 0, mistakes: 0, blunders: 0,
        bestMoves: 0, forced: 0, unscored: 0, months: new Map(),
        phases: { opening: { decisions: 0, errors: 0 }, middlegame: { decisions: 0, errors: 0 }, endgame: { decisions: 0, errors: 0 } },
      });
      const player = players.get(key);
      const stats = snapshot.sides[color];
      if (!stats) continue;
      player.games++;
      for (const field of ['decisions', 'errors', 'inaccuracies', 'mistakes', 'blunders', 'bestMoves', 'forced', 'unscored']) {
        player[field] += Number(stats[field]) || 0;
      }
      for (const phase of ['opening', 'middlegame', 'endgame']) {
        player.phases[phase].decisions += Number(stats.phases?.[phase]?.decisions) || 0;
        player.phases[phase].errors += Number(stats.phases?.[phase]?.errors) || 0;
      }
      if (!player.months.has(month)) player.months.set(month, { month, decisions: 0, errors: 0, games: 0, openingDecisions: 0, openingErrors: 0 });
      const trend = player.months.get(month);
      trend.decisions += Number(stats.decisions) || 0;
      trend.errors += Number(stats.errors) || 0;
      trend.games++;
      trend.openingDecisions += Number(stats.phases?.opening?.decisions) || 0;
      trend.openingErrors += Number(stats.phases?.opening?.errors) || 0;
    }
  }

  const result = [...players.values()].map(player => ({
    ...player,
    errorRate: player.decisions ? player.errors / player.decisions : null,
    bestMoveRate: player.decisions ? player.bestMoves / player.decisions : null,
    months: [...player.months.values()].filter(item => item.month !== 'unknown').sort((a, b) => a.month.localeCompare(b.month)).slice(-12)
      .map(item => ({ ...item, errorRate: item.decisions ? item.errors / item.decisions : null })),
  })).sort((a, b) => b.decisions - a.decisions || a.name.localeCompare(b.name));

  return {
    players: result,
    eligibleGames,
    skippedGames,
    enoughEvidence: result.some(player => player.games >= 3 && player.decisions >= 30),
  };
}
