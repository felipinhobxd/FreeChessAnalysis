# Stage 3 — Accuracy and move classification

## Goal
Make metrics perspective-safe, reproducible and honestly described. Do not replace an existing model merely because a different formula looks simpler.

## Keep quantities distinct
- Centipawn evaluation: engine score with explicit White/mover perspective.
- Lichess-style Win%: empirical scalar transform used by Lichess accuracy methodology.
- Stockfish WDL: distinct win/draw/loss model with its own behavior.
- Expected Points: P(win) + 0.5 * P(draw), from a three-outcome model.
- Game accuracy: aggregate quality metric across a player's moves.

Win% is not a full W/D/L distribution and cannot alone produce Expected Points.

## Existing implementation
Audit dist/review-classification.js, dist/expected-points-model.js, dist/review-metrics.js, dist/caps2-model.js, dist/move-classification.js and related tests. Read tools/CAPS2-CALIBRATION.md, ACCURACY-DATASET-500K.md, PART-1-VALIDATION-AUDIT.md, PART-2-ACCURACY-CLASSIFICATION.md and RESEARCH-STATUS.md.

Expected Points currently identifies as a research candidate trained against final game outcomes, not official per-move Chess.com labels. CAPS2 is proprietary; our model is an approximation.

## Lichess-style accuracy reference
Published Win% transform:
winPercent(cp) = 50 + 50 * (2 / (1 + exp(-0.00368208 * cp)) - 1)
This is algebraically equivalent to 100 / (1 + exp(-0.00368208 * cp)) for mover-relative cp. Verify clamp and edge handling against the exact upstream source revision chosen at implementation time. Treat mates, terminal, bounded and incomplete scores explicitly.

Commonly documented move-accuracy decay:
accuracy = 103.1668 * exp(-0.04354 * winDiff) - 3.1669
Do not append bonuses or use rounded constants while claiming exact reproduction. Verify exact constants, clamp, uncertainty handling and current aggregation in upstream source. Lichess aggregation can involve sliding windows, volatility weights and harmonic-mean behavior. Pin the upstream version and add test vectors. A simple arithmetic average is not exact Lichess accuracy.

## Correctness requirements
- Normalize engine scores to one canonical perspective, then convert to mover perspective at one boundary.
- Test both colors with mirrored positions.
- Compare best alternative and played continuation with compatible search settings.
- Do not mix base/deep results without provenance.
- Handle mates, forced moves, terminal/drawn positions, missing scores and bound flags.
- Missing scores must not silently become neutral/perfect values that inflate accuracy.

## Classifications
Preserve the existing product taxonomy/localized labels. Audit current Expected Points and evidence pipeline before altering thresholds. Brilliant requires more than a sacrifice: use legal, conservative tactical/positional evidence and objective soundness. Search uniqueness is not human difficulty. A missed chance requires a concrete missed opportunity, not merely a suboptimal move.
Compare with public Chess.com Classification V2 descriptions without claiming its private coefficients or exact reproduction.

## Validation
Add formula/reference-vector tests, both-color perspective tests, mates/terminal/forced/missing/bounded-score cases. Evaluate aggregate models against available game-level labels with selection-bias caveats and player-disjoint splits. A holdout repeatedly used for tuning is no longer untouched; collect a new independent split for a fresh final claim. Do not implement before Stage 3 authorization.
