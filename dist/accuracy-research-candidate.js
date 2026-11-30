// Experimental CAPS2-oriented per-move accuracy calibration.
// Not imported by production runtime. Install only in a controlled research build.
export const accuracyResearchCandidate = Object.freeze({
  version: 1,
  status: 'research-candidate',
  source: 'Chess.com Published Data API · 10,000-game player-disjoint calibration',
  engine: 'Stockfish 19 Lite single-threaded (npm 19.0.1)',
  depth: 14,
  hashMb: 24,
  trainedGames: 6002,
  validationGames: 1999,
  priorFinalTestGames: 1999,
  playerDisjoint: true,
  winK: 0.00275,
  decay: 0.155,
  floor: 0,
  centipawnFloorPerPawn: 2.25,
  offset: -2,
  aggregation: 'mean',
  forcedPolicy: 'exclude',
  byTimeClass: {
    bullet: {
      winK: 0.004,
      decay: 0.085,
      floor: 0,
      centipawnFloorPerPawn: 2.25,
      offset: 0,
      aggregation: 'blend80',
      forcedPolicy: 'exclude',
      priorFinalTestMae: 5.267,
      experimentalFinalTestMae: 4.785
    },
    blitz: {
      winK: 0.00275,
      decay: 0.145,
      floor: 0,
      centipawnFloorPerPawn: 2.25,
      offset: -2,
      aggregation: 'mean',
      forcedPolicy: 'exclude',
      priorFinalTestMae: 4.37,
      experimentalFinalTestMae: 4.119
    },
    rapid: {
      winK: 0.0035,
      decay: 0.095,
      floor: 0,
      centipawnFloorPerPawn: 2.25,
      offset: 0,
      aggregation: 'blend80',
      forcedPolicy: 'exclude',
      priorFinalTestMae: 4.908,
      experimentalFinalTestMae: 4.695
    }
  },
  validation: {
    baselineMae: 4.843,
    experimentalMae: 4.584
  },
  priorFinalTest: {
    baselineMae: 4.737,
    experimentalMae: 4.483,
    baselineRmse: 6.285,
    experimentalRmse: 5.915,
    baselineBias: 0.76,
    experimentalBias: -0.616,
    bootstrapApproximate95PercentIntervalForMaeGain: [0.166103, 0.339243]
  },
  limitations: [
    'The final-test partition had already been examined in earlier research rounds; confirmation on a fresh player-disjoint holdout is mandatory.',
    'The API contains game-level accuracy labels, not official move-level CAPS2 labels.',
    'The CP floor is a minimum evaluation-loss proxy, not literal material loss.',
    'The floor improves average error but has mixed effects by rating band; it is not a universal setting.'
  ]
});
