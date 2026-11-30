import { classifyByLoss } from './move-classification.js';
import { expectedPointsFromScore, expectedPointsLoss } from './expected-points-model.js';

const DEFAULT_WIN_K = 0.00368208;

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
  if (!best || !second || !Number.isFinite(best.depth) ||
      best.depth !== second.depth) return 0;
  const sign = side === 'w' ? 1 : -1;
  return sign * (winPercent(best, winK) - winPercent(second, winK));
}

function hasBoundedScore(line) {
  return Boolean(line?.bound || line?.lowerbound || line?.upperbound ||
    line?.lowerBound || line?.upperBound);
}

// Transparent, conservative Brilliant gate. The branching-factor × top-two
// Expected Points gap is only a proxy for decision difficulty, not a learned
// human-difficulty score. Missing or incoherent MultiPV evidence withholds the
// special label rather than manufacturing certainty.
export function brilliantDecisionEvidence({
  side,
  before,
  after,
  actual,
  accepted = false,
  sacrifice = false,
  alternatives = [],
  timeClass = null,
  ratingDifference = null,
  legalMoveCount = 0,
}) {
  const reject = reason => ({ eligible: false, reason });

  if (!accepted || !sacrifice) return reject('not-a-best-or-near-best-piece-offer');
  const loss = expectedPointsLoss(before, after, side, ratingDifference, timeClass);
  if (!Number.isFinite(loss) || loss > 0.02) return reject('move-loses-too-many-expected-points');

  const afterPoints = expectedPointsFromScore(after, side, ratingDifference, timeClass);
  if (!Number.isFinite(afterPoints) || afterPoints < 0.45) {
    return reject('resulting-position-is-too-poor');
  }

  const top = alternatives?.[0];
  const second = alternatives?.[1];
  if (!top || !second || !Array.isArray(top.pv) || !Array.isArray(second.pv) ||
      !top.pv[0] || !second.pv[0] || top.pv[0] === second.pv[0] ||
      !Number.isFinite(top.depth) || top.depth !== second.depth ||
      hasBoundedScore(top) || hasBoundedScore(second)) {
    return reject('missing-or-incoherent-root-alternatives');
  }

  const playedLine = alternatives.find(line =>
    Array.isArray(line?.pv) && line.pv[0] === actual &&
    line.depth === top.depth && !hasBoundedScore(line)
  );
  if (!playedLine) return reject('played-move-not-confirmed-in-root-multipv');

  const bestUnplayedLine = alternatives.find(line =>
    Array.isArray(line?.pv) && line.pv[0] !== actual &&
    line.depth === top.depth && !hasBoundedScore(line)
  );
  if (!bestUnplayedLine) return reject('no-valid-unplayed-alternative');

  const alternativeIsWinningMate = bestUnplayedLine.type === 'mate' &&
    (Number(bestUnplayedLine.white ?? bestUnplayedLine.value) || 0) *
      (side === 'w' ? 1 : -1) > 0;
  const alternativePoints = expectedPointsFromScore(
    bestUnplayedLine, side, ratingDifference, timeClass
  );
  if (alternativeIsWinningMate || alternativePoints >= 0.95) {
    return reject('position-was-already-overwhelmingly-winning-without-the-sacrifice');
  }

  const topPoints = expectedPointsFromScore(top, side, ratingDifference, timeClass);
  const secondPoints = expectedPointsFromScore(second, side, ratingDifference, timeClass);
  const gap = Math.max(0, topPoints - secondPoints);
  const legalMoves = Math.floor(Number(legalMoveCount));
  if (!Number.isFinite(legalMoves) || legalMoves < 2) {
    return reject('insufficient-choice-context');
  }
  const branchingFactor = Math.min(1,
    Math.log2(Math.max(2, legalMoves)) / Math.log2(32)
  );
  const difficultyScore = gap * branchingFactor;
  if (difficultyScore < 0.005) {
    return reject('move-not-distinct-enough-from-alternatives');
  }

  return {
    eligible: true,
    expectedPointsLoss: loss,
    resultingExpectedPoints: afterPoints,
    bestUnplayedExpectedPoints: alternativePoints,
    topVsSecondGap: gap,
    branchingFactor,
    difficultyScore,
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
  sacrifice = false,
  timeClass = null,
  ratingDifference = null,
  legalMoveCount = 0,
}) {
  const beforeWhite = winPercent(before);
  const afterWhite = winPercent(after);
  const beforeChance = side === 'w' ? beforeWhite : 100 - beforeWhite;
  const afterChance = side === 'w' ? afterWhite : 100 - afterWhite;
  const loss = expectedPointsLoss(before, after, side, ratingDifference, timeClass) * 100;

  if (chanceLost) return 'chance-lost';
  if (opening) return 'theory';

  const brilliance = brilliantDecisionEvidence({
    side, before, after, actual, accepted, sacrifice, alternatives,
    timeClass, ratingDifference, legalMoveCount,
  });
  if (brilliance.eligible) return 'brilliant';

  // Great is reserved for an accepted, near-unique move in a live position.
  // Equal/near-equal MultiPV choices must not inflate the Great count.
  const margin = multiPvMargin(alternatives, side);
  const isCriticalMove = accepted && margin >= 14 &&
    beforeChance > 10 && beforeChance < 90 &&
    afterChance >= Math.max(30, beforeChance - 2);
  if (isCriticalMove) return 'great';

  return classifyByLoss({ loss, exactBest: actual === bestMove });
}
