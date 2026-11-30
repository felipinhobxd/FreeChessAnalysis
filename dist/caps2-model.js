// Research-only candidate fitted against a player-disjoint 10k-game benchmark.
// This branch is not production. A fresh independent holdout is still required.
export const calibrationModel = Object.freeze({
  version: 1,
  status: 'provisional',
  source: 'Chess.com Published Data API · 10,000-game player-disjoint calibration',
  winK: 0.00275,
  decay: 0.155,
  floor: 0,
  centipawnFloorPerPawn: 2.25,
  offset: -2,
  aggregation: 'mean',
  forcedPolicy: 'exclude',
  trainedGames: 6002,
  validationGames: 1999,
  heldOutGames: 1999,
  heldOutSides: 3998,
  heldOutMae: 4.483,
  baselineHeldOutMae: 4.737,
  optimizerBoundaryWarnings: [],
  byTimeClass: {
    bullet: {
      winK: 0.004,
      decay: 0.085,
      offset: 0,
      floor: 0,
      centipawnFloorPerPawn: 2.25,
      aggregation: 'blend80',
      forcedPolicy: 'exclude',
      heldOutSides: 458,
      heldOutMae: 4.785,
      baselineHeldOutMae: 5.267
    },
    blitz: {
      winK: 0.00275,
      decay: 0.145,
      offset: -2,
      floor: 0,
      centipawnFloorPerPawn: 2.25,
      aggregation: 'mean',
      forcedPolicy: 'exclude',
      heldOutSides: 1552,
      heldOutMae: 4.119,
      baselineHeldOutMae: 4.37
    },
    rapid: {
      winK: 0.0035,
      decay: 0.095,
      offset: 0,
      floor: 0,
      centipawnFloorPerPawn: 2.25,
      aggregation: 'blend80',
      forcedPolicy: 'exclude',
      heldOutSides: 1988,
      heldOutMae: 4.695,
      baselineHeldOutMae: 4.908
    }
  },
  engine: 'Stockfish 19 Lite single-threaded (npm 19.0.1)',
  depth: 14,
  notes: [
    'Research-branch candidate only; not ready for production.',
    'The earlier final-test partition was inspected in prior research rounds.',
    'A fresh player-disjoint holdout is mandatory before merge.',
    'The centipawn floor is a proxy for evaluation loss, not material loss.'
  ]
});
