import { hasBoundedScore } from './engine-score.js';
// Experimental Expected Points model for move classification.
// Fit against the final game outcome of player-disjoint Chess.com games.
// This is NOT Chess.com's proprietary Expected Points implementation.
export const expectedPointsModel = Object.freeze({
  version: 1,
  status: 'research-candidate',
  source: 'Chess.com Published Data API · game-result calibration',
  engine: 'Stockfish 19 Lite single-threaded (npm 19.0.1)',
  depth: 14,
  hashMb: 24,
  trainingGames: 6002,
  validationGames: 1999,
  playerDisjoint: true,
  target: 'Final game outcome from the mover perspective: loss=0, draw=0.5, win=1',
  positionSampling: 'Up to six evenly spaced pre-move positions per player per game; game inverse-probability weights divided across selected positions',
  features: {
    moverCentipawns: { clamp: 1500, scale: 100 },
    ratingDifference: { clamp: 1600, scale: 400, definition: 'mover rating minus opponent rating' }
  },
  classOrder: ['loss', 'draw', 'win'],
  byTimeClass: {
    bullet: {
      intercepts: [0.9439073144187687, -1.810957280192498, 0.8670499657737301],
      coefficients: [
        [-0.07110365617927013, -2.545277420154514],
        [-0.0032911952355458136, 0.006993588173114517],
        [0.07439485141479125, 2.5382838319813996]
      ]
    },
    blitz: {
      intercepts: [0.7471899117205394, -1.3982728433953762, 0.651082931674828],
      coefficients: [
        [-0.10831401858828965, -2.6100981565085783],
        [-0.0038283946029872484, 0.011960718478538818],
        [0.11214241319127574, 2.5981374380300446]
      ]
    },
    rapid: {
      intercepts: [0.7000013223297684, -1.2936820058389302, 0.593680683509193],
      coefficients: [
        [-0.0929510007319468, -6.613538858378636],
        [-0.004275852213879223, 0.0026483546706748177],
        [0.09722685294573759, 6.6108905037079175]
      ]
    }
  },
  validation: {
    positionSamples: 22022,
    games: 1999,
    baseline: { brier: 0.2075055434, mae: 0.3840216995, logLoss: 0.6416986955 },
    candidate: { brier: 0.1507231569, mae: 0.3262582347, logLoss: 0.5223466594 },
    pairedGameBootstrapBrierImprovement: {
      mean: 0.0566861449,
      approximate95PercentInterval: [0.05050467, 0.06290709],
      replicates: 3000,
      stratifiedBySamplingCell: true
    }
  },
  limitations: [
    'The target is final game outcome, not official per-move Chess.com labels.',
    'The 10,000-game validation partition was also used in prior CAPS2 research; this is exploratory and not a pristine independent confirmation.',
    'The model uses rating difference, while Chess.com only publicly describes its own Expected Points model at a high level.',
    'No model output should be described as the official Chess.com Expected Points or Classification V2 formula.'
  ]
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const fallbackExpectedPoints = cp =>
  1 / (1 + Math.exp(-0.00368208 * clamp(cp, -1000, 1000)));

export function expectedPointsFromScore(score, side, ratingDifference = null, timeClass = null) {
  if (!score) return 0.5;
  if (hasBoundedScore(score)) return null;
  const white = Number(score.white ?? score.value);
  if (!Number.isFinite(white)) return 0.5;
  const sign = side === 'w' ? 1 : -1;

  if (score.type === 'mate') {
    const advantage = white * sign;
    return advantage > 0 ? 1 : advantage < 0 ? 0 : 0.5;
  }

  const moverCp = clamp(white * sign, -1500, 1500);
  const params = Number.isFinite(ratingDifference)
    ? expectedPointsModel.byTimeClass[timeClass]
    : null;
  if (!params) return fallbackExpectedPoints(moverCp);

  const rating = clamp(ratingDifference, -1600, 1600) / 400;
  const cp = moverCp / 100;
  const features = [cp, rating];
  const logits = params.intercepts.map((intercept, index) =>
    intercept + params.coefficients[index][0] * features[0] +
      params.coefficients[index][1] * features[1]
  );
  const maxLogit = Math.max(...logits);
  const exponentials = logits.map(value => Math.exp(value - maxLogit));
  const denominator = exponentials.reduce((sum, value) => sum + value, 0);
  const probabilities = exponentials.map(value => value / denominator);
  return clamp(probabilities[2] + 0.5 * probabilities[1], 0, 1);
}

export function expectedPointsLoss(before, after, side, ratingDifference = null, timeClass = null) {
  if (hasBoundedScore(before) || hasBoundedScore(after)) return null;
  const beforePoints = expectedPointsFromScore(before, side, ratingDifference, timeClass);
  const afterPoints = expectedPointsFromScore(after, side, ratingDifference, timeClass);
  return clamp(Math.max(0, beforePoints - afterPoints), 0, 1);
}
