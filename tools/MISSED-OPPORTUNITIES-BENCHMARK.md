# Missed-opportunity detector benchmark

This small regression benchmark checks the current detector against a curated fixture set. It is **not** a large-scale or engine-authored gold-standard dataset: score/PV evidence in the fixtures is manually specified. The numbers are regression indicators only, not accuracy claims.

## Run
`node tools/benchmark-missed-opportunities.mjs`

## Scope
- Positive cases: mate, faster mate, discovered queen attack, durable material gain, a knight fork that wins material, and a passed-pawn promotion.
- Negative cases: recapture invalidates the gain, near-equivalent MultiPV, insufficient depth, and a fork-like checking move without a verified continuation.
- Reports TP/FN/FP, precision and recall, and each fixture result.
- Exact expected labels are checked on positives. Negative cases must abstain.

## Evidence status and limitations
The fork and promotion cases expand *pattern coverage*, but their score/PV evidence is still synthetic and manually specified. They are regression fixtures, not engine-verified chess-study positions or ground-truth labels. The benchmark still does not establish reliable detection of pins, deflections, discovered attacks on rooks/minor pieces, defensive resources, zugzwang, or broad quiet-move tactics. The reported metrics must not be presented as real-world detector accuracy.

Next, add a positive fixture only after replaying the candidate and every critical alternative with the same Stockfish 19 Lite depth and MultiPV settings used by the app, then independently checking the resulting board sequence. Keep those engine-verified cases labeled separately from synthetic fixtures.
