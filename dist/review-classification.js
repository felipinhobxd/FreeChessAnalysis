import { hasBoundedScore, exactScoreLines } from './engine-score.js';
import { classifyByLoss, LOSS_THRESHOLDS } from './move-classification.js';
import { expectedPointsFromScore, expectedPointsLoss } from './expected-points-model.js';

const DEFAULT_WIN_K = 0.00368208;
const CLEARLY_WINNING_CP = 500;
const MAX_BRILLIANT_LOSS_PERCENT = 2;
const MIN_BRILLIANT_AFTER_CP = -50;

export function winPercent(score, winK = DEFAULT_WIN_K) {
  if (!score) return 50;
  if (score.type === 'mate') return score.white > 0 ? 100 : 0;
  const white = Number(score.white);
  if (!Number.isFinite(white)) return 50;
  const k = Number.isFinite(winK) ? winK : 0.00368208;
  return 100 / (1 + Math.exp(-k * Math.max(-1000, Math.min(1000, white))));
}

export function multiPvMargin(lines, side, winK = DEFAULT_WIN_K) {
  const best = lines?.[0];
  const second = lines?.[1];
  if (!best || !second || hasBoundedScore(best) || hasBoundedScore(second) || !Number.isFinite(best.depth) ||
      best.depth !== second.depth) return 0;
  const sign = side === 'w' ? 1 : -1;
  return sign * (winPercent(best, winK) - winPercent(second, winK));
}

function moverScore(score, side) {
  if (!score) return null;
  const white = Number(score.white ?? score.value);
  if (!Number.isFinite(white)) return null;
  return white * (side === 'w' ? 1 : -1);
}

function isWinningMate(score, side) {
  return score?.type === 'mate' && (moverScore(score, side) ?? 0) > 0;
}

function isClearlyWinningAlternative(score, side) {
  if (isWinningMate(score, side)) return true;
  if (score?.type === 'mate') return false;
  const cp = moverScore(score, side);
  return Number.isFinite(cp) && cp >= CLEARLY_WINNING_CP;
}

function sameDepthRootLines(before, alternatives) {
  if (!before || !Number.isFinite(before.depth) || !Array.isArray(before.pv) || !before.pv[0]) {
    return [];
  }
  return [before, ...exactScoreLines(alternatives)]
    .filter(line => line && !hasBoundedScore(line) && line.depth === before.depth &&
      Array.isArray(line.pv) && line.pv[0] &&
      (line.type === 'mate' || Number.isFinite(Number(line.white ?? line.value))));
}

export function searchComplexityEvidence(history) {
  if (!Array.isArray(history) || history.length < 2) {
    return {
      status: 'unavailable',
      humanFindingDifficulty: 'not-measured',
      searchDifficultyProxy: 'unavailable',
      searchDepths: [],
      bestMoveSwitches: null,
      firstFinalBestDepth: null,
      finalMoveStableIterations: null
    };
  }

  const rows = history
    .filter(row => Number.isFinite(row?.depth) && typeof row.bestMove === 'string' && row.bestMove)
    .sort((a, b) => a.depth - b.depth);
  if (rows.length < 2) {
    return {
      status: 'unavailable',
      humanFindingDifficulty: 'not-measured',
      searchDifficultyProxy: 'unavailable',
      searchDepths: rows.map(row => row.depth),
      bestMoveSwitches: null,
      firstFinalBestDepth: null,
      finalMoveStableIterations: null
    };
  }

  const finalMove = rows.at(-1).bestMove;
  const finalDepth = rows.at(-1).depth;
  const firstFinal = rows.find(row => row.bestMove === finalMove);
  let stableTail = 0;
  for (let index = rows.length - 1; index >= 0; index--) {
    if (rows[index].bestMove !== finalMove) break;
    stableTail++;
  }
  let switches = 0;
  for (let index = 1; index < rows.length; index++) {
    if (rows[index].bestMove !== rows[index - 1].bestMove) switches++;
  }

  const lateEmergence = firstFinal.depth >= finalDepth * 0.7;
  const stableEarly = firstFinal.depth <= finalDepth * 0.5 && stableTail >= 3 && switches <= 1;
  const searchDifficultyProxy = lateEmergence || switches >= 3
    ? 'more-complex'
    : stableEarly ? 'less-complex' : 'uncertain';

  return {
    status: 'measured-engine-search-history',
    humanFindingDifficulty: 'not-measured',
    searchDifficultyProxy,
    searchDepths: rows.map(row => row.depth),
    bestMoveSwitches: switches,
    firstFinalBestDepth: firstFinal.depth,
    finalMoveStableIterations: stableTail,
    finalBestMove: finalMove
  };
}

// Root alternatives are part of the brilliance proof, not a substitute for a
// human-difficulty model. A high best/second gap indicates uniqueness, not
// necessarily that a human would find the move difficult.
export function brilliantDecisionEvidence({
  side,
  before,
  after,
  actual,
  accepted = false,
  loss,
  alternatives = [],
  sacrificeEvidence = null,
  timeClass = null,
  ratingDifference = null,
  searchHistory = null,
  searchComplexity = null,
}) {
  if (hasBoundedScore(before) || hasBoundedScore(after) || alternatives.some(hasBoundedScore)) {
    return { qualifies: false, reason: 'bounded-engine-score' };
  }
  if (!accepted) return { qualifies: false, reason: 'move-is-not-best-or-nearly-best' };
  if (sacrificeEvidence?.qualifies !== true) {
    return { qualifies: false, reason: sacrificeEvidence?.reason || 'no-verified-piece-sacrifice' };
  }
  if (!Number.isFinite(loss) || loss > MAX_BRILLIANT_LOSS_PERCENT) {
    return { qualifies: false, reason: 'move-is-not-excellent' };
  }

  const afterCp = moverScore(after, side);
  if (isWinningMate(after, side)) {
    // A positive mate for the mover is a sound resulting position.
  } else if (after?.type === 'mate' || !Number.isFinite(afterCp) ||
      afterCp < MIN_BRILLIANT_AFTER_CP) {
    return { qualifies: false, reason: 'resulting-position-is-too-bad' };
  }

  const rootLines = sameDepthRootLines(before, alternatives);
  const playedLine = rootLines.find(line => line.pv[0] === actual);
  if (!playedLine) {
    return { qualifies: false, reason: 'played-move-has-no-matching-root-line' };
  }
  const alternativesWithoutPlayedMove = rootLines.filter(line => line.pv[0] !== actual);
  if (!alternativesWithoutPlayedMove.length) {
    return { qualifies: false, reason: 'insufficient-root-alternatives' };
  }

  // If another move would still leave the mover completely winning, the
  // sacrifice was not necessary to preserve the position.
  if (alternativesWithoutPlayedMove.some(line => isClearlyWinningAlternative(line, side))) {
    return { qualifies: false, reason: 'position-remains-clearly-winning-without-sacrifice' };
  }

  const scoredLines = rootLines.map(line => ({
    move: line.pv[0],
    points: expectedPointsFromScore(line, side, ratingDifference, timeClass)
  })).filter(line => Number.isFinite(line.points))
    .sort((a, b) => b.points - a.points);
  if (scoredLines.length < 2) {
    return { qualifies: false, reason: 'insufficient-scored-alternatives' };
  }
  const bestPoints = scoredLines[0].points;
  const secondPoints = scoredLines[1].points;
  const playedPoints = scoredLines.find(line => line.move === actual)?.points;
  if (!Number.isFinite(playedPoints) ||
      bestPoints - playedPoints > MAX_BRILLIANT_LOSS_PERCENT / 100) {
    return { qualifies: false, reason: 'played-move-is-not-nearly-best' };
  }

  const viableAlternatives = scoredLines.filter(line =>
    line.move !== actual && bestPoints - line.points <= 0.02
  ).length;
  const bestSecondGap = Math.max(0, bestPoints - secondPoints);
  const uniqueness = bestSecondGap >= 0.05 ? 'isolated-best-line'
    : bestSecondGap >= 0.02 ? 'clear-preference'
      : 'multiple-near-equivalent-lines';

  return {
    qualifies: true,
    reason: 'sound-nearly-best-voluntary-piece-sacrifice',
    expectedPointsLoss: loss / 100,
    afterMoverCp: afterCp,
    bestSecondGap,
    viableAlternatives,
    uniqueness,
    searchComplexity: searchComplexity || searchComplexityEvidence(searchHistory),
    humanFindingDifficulty: 'not-measured',
    evidence: sacrificeEvidence
  };
}

export function classifyReviewMove({
  side,
  before,
  after,
  actual,
  bestMove,
  accepted = false,
  chanceLost = false,
  opening = false,
  alternatives = [],
  sacrificeEvidence = null,
  timeClass = null,
  ratingDifference = null,
  searchHistory = null,
  searchComplexity = null,
}) {
  const beforeWhite = winPercent(before);
  const afterWhite = winPercent(after);
  const beforeChance = side === 'w' ? beforeWhite : 100 - beforeWhite;
  const afterChance = side === 'w' ? afterWhite : 100 - afterWhite;
  const expectedLoss = expectedPointsLoss(before, after, side, ratingDifference, timeClass);
  if (!Number.isFinite(expectedLoss)) return null;
  const loss = expectedLoss * 100;

  // Decide severe losses before applying book, tactical or positive labels.
  if (loss > LOSS_THRESHOLDS.mistake) return 'blunder';
  if (chanceLost) {
    // Expected points can compress the swing when a missed tactic also
    // turns a playable position into a clearly losing one.
    const beforeCp = moverScore(before, side);
    const afterCp = moverScore(after, side);
    if (before?.type === 'cp' && after?.type === 'cp' &&
        before.depth >= 14 && before.depth === after.depth &&
        beforeCp !== null && afterCp !== null &&
        beforeCp >= -100 && afterCp <= -200 && beforeCp - afterCp >= 250) {
      return 'blunder';
    }
    return 'chance-lost';
  }
  if (opening) return 'theory';

  const brilliant = brilliantDecisionEvidence({
    side, before, after, actual, accepted, loss, alternatives,
    sacrificeEvidence,
    timeClass, ratingDifference, searchHistory, searchComplexity
  });
  if (brilliant.qualifies) return 'brilliant';

  // Great is reserved for an accepted, near-unique move in a live position.
  // Equal/near-equal MultiPV choices must not inflate the Great count.
  const margin = multiPvMargin([before, ...alternatives], side);
  const isCriticalMove = accepted && loss <= LOSS_THRESHOLDS.good && margin >= 14 &&
    beforeChance > 10 && beforeChance < 90 &&
    afterChance >= Math.max(30, beforeChance - 2);
  if (isCriticalMove) return 'great';

  return classifyByLoss({ loss, exactBest: actual === bestMove });
}
