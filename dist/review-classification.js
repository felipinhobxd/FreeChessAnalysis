import { classifyByLoss } from './move-classification.js';
import { getAccuracyModel } from './review-metrics.js';
import { expectedPointsLoss } from './expected-points-model.js';

export function winPercent(score, winK = getAccuracyModel().winK) {
  if (!score) return 50;
  if (score.type === 'mate') return score.white > 0 ? 100 : 0;
  const white = Number(score.white);
  if (!Number.isFinite(white)) return 50;
  const k = Number.isFinite(winK) ? winK : 0.00368208;
  return 100 / (1 + Math.exp(-k * Math.max(-1000, Math.min(1000, white))));
}

export function multiPvMargin(lines, side, winK = getAccuracyModel().winK) {
  const best = lines?.[0];
  const second = lines?.[1];
  if (!best || !second || !Number.isFinite(best.depth) ||
      best.depth !== second.depth) return 0;
  const sign = side === 'w' ? 1 : -1;
  return sign * (winPercent(best, winK) - winPercent(second, winK));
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
}) {
  const winK = getAccuracyModel(timeClass).winK;
  const sign = side === 'w' ? 1 : -1;
  const beforeWhite = winPercent(before, winK);
  const afterWhite = winPercent(after, winK);
  const beforeChance = side === 'w' ? beforeWhite : 100 - beforeWhite;
  const afterChance = side === 'w' ? afterWhite : 100 - afterWhite;
  const loss = expectedPointsLoss(before, after, side, ratingDifference, timeClass) * 100;

  if (chanceLost) return 'chance-lost';
  if (opening) return 'theory';

  // A brilliant move must be a verified good piece sacrifice, not merely a
  // large gap between the engine's first and second choices.
  const isGoodSacrifice = accepted && sacrifice &&
    beforeChance < 90 && afterChance >= 38 &&
    afterChance >= beforeChance - 2;
  if (isGoodSacrifice) return 'brilliant';

  // Great is reserved for an accepted, near-unique move in a live position.
  // Equal/near-equal MultiPV choices must not inflate the Great count.
  const margin = multiPvMargin(alternatives, side, winK);
  const isCriticalMove = accepted && margin >= 14 &&
    beforeChance > 10 && beforeChance < 90 &&
    afterChance >= Math.max(30, beforeChance - 2);
  if (isCriticalMove) return 'great';

  return classifyByLoss({ loss, exactBest: actual === bestMove });
}
