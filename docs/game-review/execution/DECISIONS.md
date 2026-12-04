# Game Review — Technical decision log

Append decisions as they are made. Do not erase history; supersede an earlier decision with a new dated entry and rationale.

## D-001 — Modular docs and progressive disclosure
- Date: 2026-12-04
- Decision: Keep stable repository rules in root AGENTS.md; stage specs/execution logs under docs/game-review/; task prompts under prompts/game-review/.
- Rationale: Avoid giant prompts, duplicated research and unnecessary context loading.

## D-002 — Existing implementation is the starting point
- Date: 2026-12-04
- Decision: Audit and extend existing engine, worker, opening, selective-reanalysis, accuracy, rating and Syzygy modules rather than rebuilding them.
- Evidence: Baseline inventory in docs/game-review/README.md and research under tools/.

## D-003 — Syzygy remains user-initiated by default
- Date: 2026-12-04
- Decision: Do not turn the existing Lichess lookup into automatic per-position network traffic.
- Rationale: Preserve privacy, predictable network use, rate limits and product semantics. Local/automatic alternatives require a separate size/UX/cost review.

## D-004 — Keep statistical concepts separate
- Date: 2026-12-04
- Decision: Treat centipawns, Lichess-style Win%, Stockfish WDL, Expected Points, game accuracy and performance rating as distinct.
- Rationale: Different definitions, targets and calibration requirements.

## D-005 — Count cache misses before starting the auxiliary Lite worker
- Date: 2026-12-04
- Decision: Keep the existing two-worker eligibility rules and start the auxiliary only when at least eight positions still need engine searches after the existing node and recent-position cache lookups.
- Evidence: In the Opera Game prefix probe, the original code attempted to start an auxiliary in all five warm repetitions despite zero base searches. The candidate attempted none. Both used the same Stockfish 19 Lite WASM, one thread and 24 MiB per instance, depth 8 and MultiPV 3.
- Compatibility: Keep the existing bounded caches and stored-study format. Recent search keys include the WASM digest, effective engine settings, depth, requested MultiPV, base FEN and reversible history. Reuse requires completed lines at the requested depth without UCI bounds. Preserve the search history used by selective reanalysis.

## D-006 — Recover from worker failure without restarting the review
- Date: 2026-12-04
- Decision: Discard a failed auxiliary and retry only the interrupted base position on the primary. A retired worker loses its cached initialization and can no longer deliver messages. Cancellation waits up to two seconds for the active UCI search to stop before retiring an unresponsive worker.
- Evidence: Tests simulate failure during auxiliary search, an unresponsive cancellation, a replacement worker and a late event from the retired worker.
- Scope: Keep the existing profiles, scheduling architecture and analysis limits. Additional pool tuning requires representative benchmarks on physical devices.

## D-007 — Retain the worker policy pending hardware-specific evidence
- Date: 2026-12-04
- Evidence: Replaying the exact warm state of the slow browser worker reproduced the deep-search outlier and best-move change in a single isolated engine. The engine expanded about 4.94 times as many nodes as the fresh process at a similar NPS.
- Decision: Keep exact result reuse and the current Lite, NNUE, depth, MultiPV, Hash and worker eligibility policy. A universal reset of engine state or a one-worker policy is not supported by one reproduced position. Either changes enough search conditions to require a representative latency and quality comparison, including real mobile devices.
- Observability: Record UCI nodes, NPS, Hash occupancy and engine-reported time and use alternate order in the full-depth worker benchmark. Allow explicit real fixtures and sample counts.

## D-008 — Validate completion before marking live analysis reusable
- Date: 2026-12-04
- Evidence: A browser regression test returned a shallow result and reproduced that resuming analysis skipped the next search. The live completion key was being set independently of the exact-result validation used by the normal review cache.
- Decision: Reuse the existing completion validator before marking a live search reusable or seeding a review from the exploration path. A legal forced position can complete with fewer lines than the requested MultiPV. Progressive display remains available while the result is incomplete.

## D-009 — Future Game Review search depths
- Date: 2026-12-04
- Status: Deferred until Stage 1 is completed and explicitly approved and the next stage is authorized. The current Stage 1 depth and benchmark settings remain the reference for its comparisons.
- Requirement: Use depth 12 for the main Game Review pass and depth 18 for selective reanalysis when the position warrants it. Use Stockfish 19 Lite with NNUE and MultiPV 3 for both passes. Manual board analysis continues to use the depth chosen by the user.
- Acceptance: Compare this configuration with the approved baseline on the same representative real games and under matched benchmark conditions. Define material regression thresholds before running the comparison. Measure total and first-result latency, compare evaluation scores and move classifications, and verify detection of missed opportunities and reference mates. Adopt depth 12 only if the evidence shows that evaluation quality, classification and opportunity detection remain within the agreed tolerances.

## D-010 — Preserve dynamic dispatch and reuse pending a broader reset-policy win
- Date: 2026-12-04
- Evidence: Reallocating the transposition table at the same 24 MiB reduced the archived outlier's node count but differed from a fresh process. Both `ucinewgame` and `Clear Hash` reset the wider search state in the pinned build and reproduced the fresh result. The effect depends on more than the transposition table.
- Decision: Preserve the current dynamically dispatched pool and completed-result cache. Neither fixed assignment nor a selective reset improved the warm median in the real-game scheduler probe. Both reset variants lowered the sampled warm maximum, with a median cost and too few independent games to approve a browser or mobile rollout. Keep the engine and depth settings of Stage 1.
- Validation: The existing browser benchmark now records absolute centipawn deltas, reference MultiPV gaps where available and mate agreement. A focused test verifies separation of interleaved UCI replies and per-worker queued searches.

## D-011 — Scope the 12/18 configuration to Game Review
- Date: 2026-12-04
- Decision: Default new Game Reviews to depth 12. Keep explicit review-depth preferences and existing saved reports usable. Keep the existing selective trigger, paired positions and budgets, and use depth 18 only when the base depth is below 18. Keep Stockfish 19 Lite, its NNUE, MultiPV 3 for review, and the independent manual-analysis settings.
- Preliminary acceptance: Use identical real-game fixtures and engine options with alternated baseline/candidate runs. Look for at least a 10% reduction in median total time in each tested worker layout, preserve reference mates in one, and require at least 85% agreement among classified moves, at least 80% agreement on base best moves, a median absolute score delta of at most 20 cp, and a median absolute per-side accuracy change of at most 3 percentage points. Report changed opportunity and longer-mate detections separately and review each observed change before rollout. These are local screening criteria, not an external calibration or physical-device performance certification.
- Delivery: The user chose to keep commits local while an ordinary push to main can trigger the Vercel deployment and Android APK publication.
- Result: The local candidate met the latency, median score-delta, best-move, aggregate accuracy and mate-in-one checks on the small corpus. Classification agreement was 79.8% against the 85% gate. The corpus had no missed-opportunity labels, so its opportunity recall remains unvalidated. Keep this candidate local and separate from the Stage 1 integration.
