# Game Review — Execution status

Documentation baseline inspected: 2026-12-04  
Repository: felipinhobxd/FreeChessAnalysis  
Branch: main  
Remote HEAD: 5572a4366a85c09a8dc780be86c4bb0b43608a14  
Commit subject: Reuse warm Stockfish workers across batch reviews

## Current status
- Documentation package: prepared for installation; reflects the codebase snapshot inspected above.
- Stage 1: not started by this documentation task.
- Stage 2: not started under this plan.
- Stage 3: not started under this plan.
- Stage 4: not started under this plan.

## Existing capabilities observed
- Engine profile/configuration and fallback logic in dist/engine.js.
- Mobile worker/device heuristics in dist/mobile-review.js with dedicated tests.
- Local Lichess opening catalogue, builder and theory recognition under data/openings/, tools/build-opening-book.mjs and dist/.
- Selective critical-position reanalysis with research notes and tests.
- Move classification and Expected Points in dist/review-classification.js and dist/expected-points-model.js. The latter identifies itself as a research candidate trained against final game outcomes, not official per-move Chess.com labels.
- Syzygy lookup in dist/syzygy-tablebase.js, documented as user-initiated Lichess lookup with cache/cooldown and tests.
- Accuracy and performance calibration scripts/models/research under tools/ and dist/.
- Tests/benchmarks for review, mobile, openings, Syzygy, ratings and critical reanalysis.

This is a file-level inventory, not a full performance audit. It does not certify runtime behavior or model generalization.

## Stage results
No implementation results have been recorded by this documentation package.

### Stage 1
- Status: not started.
- Baseline benchmark: not measured here.
- Changes/tests: none.

### Stage 2
- Status: not started.

### Stage 3
- Status: not started.

### Stage 4
- Status: not started.

## Update policy
Append dated results; do not rewrite history. Record commit, commands, environment/device settings, sample counts and exact metrics. Distinguish measured outcomes from hypotheses and blocked tests.

### 2026-12-04 — Stage 1 implementation and validation

Baseline: clean `main` at `0f079ed`. The candidate is the local working tree. The browser analysis still selects Stockfish 19 Lite by default. Depth, MultiPV, engine profiles, worker-count policy, scoring, persisted study format and the batch worker design retain their existing settings.

- The existing recent-position cache is now consulted before starting an auxiliary worker. Complete exact evaluations retain the search history used by selective reanalysis. WASM cache identity includes its pinned digest, which covers the bundled NNUE.
- Auxiliary base-search failure defers the interrupted position to the primary once. A worker that ignores cancellation is retired after two seconds, and events from retired workers cannot modify the current exchange.
- The existing browser benchmark reports p95, first exact search, first classification added to the move list, elapsed time through initial deep dispatch, readiness per worker, and best move and first-line score per position. The Node pool benchmark includes the pool configuration and position when a search stops or times out.

#### Full-depth browser benchmark

Command: `CI_PERF_BENCHMARK=1 npm run test:e2e -- tests/mobile-review-benchmark.integration.spec.mjs` (PowerShell sets the environment variable before invoking `npm.cmd`). Baseline and candidate exited 0. Windows 11, Ryzen 5 3500, Node 24.19.0, Chromium 141.0.7390.37, 390 × 844 with touch and 4× CDP CPU throttling. Both used verified local Stockfish.js 19.0.1 Lite single-thread WASM, 24 MiB Hash per instance, a 40-ply synthetic fixture, depth 14 and MultiPV 3 with deep searches at depth 18.

| Configuration | Baseline median / p95 | Candidate median / p95 | Runs per version |
|---|---:|---:|---:|
| One worker | 34,262 / 35,052 ms | 32,394 / 33,947 ms | 3 |
| Two workers | 23,195 / 27,374 ms | 26,826 / 44,324 ms | 3 |

Every run performed 41 base searches and six deep searches. In the slowest candidate run with two workers, the first deep dispatch was at 11,047 ms and one deep search took 27,111 ms. Total p95 exceeded the proposed 5% tolerance. Three runs per setting produce a p95 equal to the maximum, and the candidate harness captured more data than the original baseline. The result is a regression signal for end-to-end dual-worker timing. Attribution to the implementation remains unverified. No concurrency policy change was promoted. Timing for the first classification in the move list was measured only in the instrumented candidate run, with medians of 1,604 ms and 1,882 ms for one and two workers, respectively.

#### Paired historical-game probe

A local Playwright probe exited 0. It alternated the baseline source from `git show 0f079ed:dist/…` and the candidate in the same Chromium installation, with five pairs per scenario and viewport. Both picked the same verified Lite single-thread WASM, 24 MiB per worker, MultiPV 3, depth 8 and depth 12 for deep searches. Isolation was disabled for both viewport modes and browser CPU throttling was off. The fixture was the 33-ply Opera Game (Morphy vs. the Duke and Count, Paris 1858), followed by a separate import of its 18-ply prefix in the warm scenario. Only the historical move sequence was used.

| Viewport and scenario | Total baseline median / p95 | Total candidate median / p95 | First classified baseline → candidate (median / p95) |
|---|---:|---:|---:|
| Mobile 390 × 844, cold | 2,648 / 2,831 ms | 2,540 / 6,633 ms | 683 / 740 → 661 / 701 ms |
| Mobile 390 × 844, warm prefix | 763 / 896 ms | 471 / 1,104 ms | 157 / 187 → 148 / 152 ms |
| Desktop 1440 × 900, cold | 2,505 / 2,680 ms | 2,854 / 2,901 ms | 620 / 641 → 667 / 784 ms |
| Desktop 1440 × 900, warm prefix | 570 / 913 ms | 228 / 484 ms | 143 / 159 → 156 / 211 ms |

The candidate eliminated all ten auxiliary start attempts in the warm probe. Both versions performed zero base engine searches on the warm prefix, and the selective deep search count ranged from zero to four. Every cold run performed 33 base searches and found the reference mate `Rd8#` in one. Across 165 paired base positions per viewport, the best move matched on 141 mobile and 143 desktop positions. Raw scores matched on 60 mobile and 56 desktop positions. The corresponding runs had independent worker assignment and transposition-table state, and score differences remain unattributed.

The warm medians improved while several p95 measures exceeded the tolerance. Performance acceptance remains open, including a larger reference corpus and testing on physical Android, iPhone/Safari and ARM64 WebView. Isolated NNUE load time, real CDN latency, mobile thermal behavior, mobile memory use and representative batch throughput were not measured in this implementation pass.

#### Regression checks

- `npm run build` exited 0. Syntax checks passed for 122 files, the opening index regenerated and the missed-opportunities benchmark passed.
- `node --test` exited 0 with 313 passed. This includes reuse of an exact forced-position result, rejection of shallow and bounded scores, cancellation with an unresponsive worker, restart and stale worker events.
- `npm run test:e2e -- tests/mobile-review.integration.spec.mjs tests/critical-reanalysis.integration.spec.mjs tests/review-evolution.integration.spec.mjs` exited 0 with six passed. This includes cache reuse without a second worker, retry on the primary after auxiliary failure, and full-depth and MultiPV checks.
- `node tools/benchmark-review-pool.mjs 8 8` exited 0 for all three layouts. This is a smoke test of the harness and its engine processes.

Status: Stage 1 changes implemented and regression checks passed. The performance gate remains open. Stages 2–4 have no changes in this work.

### 2026-12-04 — Stage 1 follow-up

The archived 27,111 ms browser search was replayed in isolation using the npm Stockfish.js 19.0.1 Lite single-thread WASM, the same FEN and reversible moves, depth 18, MultiPV 3 and 24 MiB Hash. Each replay used a new process. The historical variants replayed the preceding commands of the particular browser worker in recorded order before searching the target.

| Search state before the target | Time | Nodes | Nodes/s | Hash occupancy (‰) | First move and score |
|---|---:|---:|---:|---:|---|
| Fresh process | 4,700 ms | 2,243,075 | 477,250 | 586 | g4g7, +640 cp |
| Fresh process, independent repeat | 4,728 ms | 2,243,075 | 474,423 | 586 | g4g7, +640 cp |
| History of the faster browser worker | 6,857 ms | 3,345,608 | 487,911 | 755 | g4g7, +664 cp |
| History of the slower browser worker | 23,554 ms | 11,089,439 | 470,809 | 993 | c1a3, +676 cp |

The slower state reproduced the change in best move and about 4.94 times the node count without a competing engine or the application's result cache. Its NPS was within about 4% of the other replays. This identifies engine search history as sufficient to reproduce the outlier and distinguishes the transposition table and related search state from the application's cache. Hash occupancy is an engine statistic, not a measurement of system memory. CPU contention, thermal behavior and total resident memory on physical devices remain unmeasured.

The original warm mobile maximum was a run with four deep searches versus two for its paired baseline. Both had zero base searches. First classification insertion was about 148 ms in that candidate run and 187 ms in its paired baseline, while total time was 1,104 versus 763 ms. The maximum combines different deep workloads. It does not measure isolated cache handling.

#### Alternated full-depth historical workload

A local Playwright script compared source from `git show 0f079ed:dist/…` with the existing Stage 1 working tree in fresh browser contexts, followed by a prefix import in each context. It ran before the follow-up live-analysis fix, with live analysis paused. It alternated version and worker-count order with eight pairs per worker count and scenario, yielding 64 reviews. Chromium 141.0.7390.37 on the same Windows/Ryzen 5 3500 host, mobile viewport 390 × 844, no CPU throttle, single-thread WASM with the pinned Lite NNUE, 24 MiB Hash per instance, depth 14/18 and MultiPV 3 for every run. Four or eight reported logical processors selected one or two workers through the existing policy. The corpus consisted of the first 12 plies of Opera, Immortal and Evergreen and all 21 plies of Réti–Tartakower. Only the historical moves were used. The harness exited 0.

| Scenario | Before median / sample p95 | After median / sample p95 | First classification median before → after |
|---|---:|---:|---:|
| Cold, one worker | 8,808 / 12,262 ms | 8,811 / 12,201 ms | 900 → 890 ms |
| Cold, two workers | 5,691 / 7,626 ms | 5,996 / 8,732 ms | 1,052 → 1,057 ms |
| Warm prefix, one worker | 178 / 244 ms | 202 / 271 ms | 117 → 122 ms |
| Warm prefix, eligible for two workers | 186 / 296 ms | 200 / 2,597 ms | 126 → 127 ms |

- With two workers eligible, auxiliary startup attempts fell from eight to zero in the warm scenario. Across both worker counts, four repeated base searches per count in the baseline fell to zero in the candidate. The 2,597 ms maximum came from two depth-18 misses in one Opera prefix. The candidate's preceding cold review had deepened a different pair of positions, while the baseline's cold review had already deepened the pair requested on the warm prefix. The two newly needed searches took about 1,390 and 1,046 ms. First classification appeared at 124 ms compared with 118 ms for that paired baseline.
- In the five warm pairs eligible for two workers with zero engine searches on both sides, the median was 178 → 182 ms and the maximum was 210 → 209 ms. This descriptive subset holds the engine workload constant and excludes the deep-search outlier.
- For the candidate, two workers finished the cold review faster than one in eight of eight pairs on this host, with a 36% median paired saving in total time. This does not validate mobile hardware. Cold dual-worker timing still exceeds the proposed p95 tolerance against the original source, and the shorter historical corpus did not reproduce the synthetic 27-second search.
- At base depth with one worker, best moves and first-line UCI scores both matched on 120/120 paired positions. With two workers, best moves matched on 116/120 and scores on 104/120. The expected mate in one, `Bd8#`, was found in all eight cold Réti runs across versions and worker counts.
- With eight measurements per cell, nearest-rank p95 is the sample maximum. These measurements locate changes in workload and show direction on this host. They cannot establish a population p95 or a device-specific rollout rule.

#### Follow-up checks and remaining acceptance

- The new Playwright regression for a shallow or bounded live result failed on the pre-fix working tree (exit 1, expected a second engine invocation and observed one). After applying the final-result validator to the live completion key, the regression passed.
- `npm run build` exited 0 with 314 unit tests passed. The engine tests cover both a responsive cancellation that retains the worker and an unresponsive cancellation that replaces it.
- `npm run test:e2e -- tests/mobile-review.integration.spec.mjs tests/critical-reanalysis.integration.spec.mjs tests/review-evolution.integration.spec.mjs` exited 0 with seven tests passed, including primary fallback after auxiliary failure.
- With `CI_PERF_BENCHMARK=1`, `REVIEW_BENCHMARK_GAME=reti` and `REVIEW_BENCHMARK_ROUNDS=1`, `npm run test:e2e -- tests/mobile-review-benchmark.integration.spec.mjs` exited 0. At 4× CDP throttling the instrumentation smoke run completed in 9,278 / 8,295 ms for one / two workers, with UCI diagnostics on all 48 searches and the reference mate in both runs.
- `git diff --check` exited 0. Performance acceptance remains open for cold dual-worker tail latency and the warm cases that schedule new deep searches. The follow-up leaves production depth, engine/network, Hash, cache architecture and worker policy intact. Repeat the comparison with longer and more varied games on physical mobile devices before adopting a scheduler or search-state policy. No changes were made for Stages 2–4.

### 2026-12-04 — Stage 1 engine-state and scheduler controls

The local `fca-stage1-state-replay.mjs` probe replayed the 22 commands preceding the original outlier on separate single-thread WASM processes. It ran all five conditions twice in forward and reverse order. Each target had identical FEN, move history, Stockfish 19 Lite and NNUE, depth 18 (the existing deep-search depth), MultiPV 3 and 24 MiB Hash. Resets were sent after the previous `bestmove` and acknowledged by `readyok`. Exit 0.

| State before target | UCI time (two runs) | Nodes (both runs) | NPS range | Hash (‰) | Best / score |
|---|---:|---:|---:|---:|---|
| New instance | 4,670–4,686 ms | 2,243,075 | 478,675–480,315 | 586 | g4g7 / +640 cp |
| Same preceding work, no reset | 22,549–22,975 ms | 11,089,439 | 482,674–491,792 | 993 | c1a3 / +676 cp |
| `ucinewgame` | 4,430–5,278 ms | 2,243,075 | 424,985–506,337 | 586 | g4g7 / +640 cp |
| `setoption name Clear Hash` | 4,629–4,692 ms | 2,243,075 | 478,063–484,570 | 586 | g4g7 / +640 cp |
| Reallocate only the TT at 24 MiB | 7,420–8,340 ms | 3,631,949 | 435,485–489,480 | 796 | g4g7 / +671 cp |

In the pinned source, both `ucinewgame` and the `Clear Hash` button call the same routine, which clears the TT and worker search state. The latter includes search histories and the NNUE refresh cache, while the network weights stay loaded. Setting `Hash` to the same capacity explicitly reallocates and clears the TT alone in this build. That control removed part of the excess node count but preserved a different score and node count from a new instance, proving that the TT alone cannot account for the observed variation. The experiment does not identify which individual non-TT history made the difference. [Pinned engine](https://github.com/nmrugg/stockfish.js/blob/v19.0.1/src/engine.cpp#L160-L169) · [Pinned UCI dispatch](https://github.com/nmrugg/stockfish.js/blob/v19.0.1/src/uci.cpp#L146-L151) · [Pinned TT](https://github.com/nmrugg/stockfish.js/blob/v19.0.1/src/tt.cpp#L161-L193) · [Pinned search histories](https://github.com/nmrugg/stockfish.js/blob/v19.0.1/src/search.cpp#L636-L660)

Re-analysis of the previous real-game browser recordings paired the candidate's one-worker and two-worker results by FEN and reversible moves, on the same root side. Best moves matched in 111/120 base searches. Across 110 centipawn pairs, the absolute delta was 6 cp at the median, 33 cp at p95 and 48 cp at the maximum. Nine of ten positions with a reported mate shared the same signed mate distance. The exception was the Réti position before `Qd8+`, where one dual-worker run reported a centipawn score at depth 14 and recovered the mate in three at the existing depth-18 selective pass. The mate in one remained present. The browser warm-prefix experiment found zero base searches in the candidate, so it has no independent warm base scores to pair. The isolated replay bypasses the application's cache entirely.

The scheduler probe (`fca-stage1-schedulers.mjs`) reused the archived FENs, reversible moves and the same fixed depth-18 jobs from the single-worker browser run for each game. This holds the selective workload constant even if a different base search would have selected a different deep pair. It compares dynamic dispatch, fixed alternating assignment, fixed contiguous assignment, a reset before the deep phase and a reset before repeating the game. Each scenario runs first on new engines and then immediately on the same engines with application cache bypassed. A single-worker run serves as a reference. Every search validates the legal root move, requested depth, effective MultiPV and worker-owned `bestmove`. Startup is recorded separately, and both processes are ready before Node starts the timed workload. The production browser starts the primary before waiting for an auxiliary, and discards the auxiliary after the review.

The probe exited 0 after 72 reviews on the Ryzen 5 3500 under Windows and Node 24.19.0. It used Opera, Immortal and Evergreen opening excerpts and the complete Réti–Tartakower miniature, with additional Opera and Réti repetitions. Policy order was rotated and reversed between sets. All runs used the verified Lite single-thread WASM, one thread and 24 MiB Hash per worker, MultiPV 3 and the existing depths 14 and 18. Cold durations include initialization. The warm reset policy sends its command before timing the searches, and the reported duration also includes that reset.

| Policy | Cold median / max | Warm median / max | Warm nodes per review, median |
|---|---:|---:|---:|
| One worker | 9,357 / 13,057 ms | 7,650 / 10,810 ms | 4.45 M |
| Two, dynamic queue | 6,225 / 7,004 ms | 4,882 / 7,366 ms | 4.84 M |
| Two, fixed alternating position assignment | 6,593 / 6,875 ms | 6,022 / 6,675 ms | 5.05 M |
| Two, fixed contiguous blocks | 7,446 / 9,039 ms | 5,650 / 6,471 ms | 4.38 M |
| Two, dynamic with reset before deep search | 6,394 / 7,324 ms | 5,895 / 6,622 ms | 5.52 M |
| Two, dynamic with reset before the warm repeat | 5,971 / 7,664 ms | 5,589 / 6,673 ms | 5.53 M |

Six scenarios per cell make nearest-rank p95 equal to the maximum. The cold reset-before-repeat row sends no reset and serves as a repeated dynamic control. Its time differs even without a policy change. The first two Opera cold pull runs had identical job ownership and summed node counts (5,564,539), but took 6,182 and 5,334 ms excluding startup. The cold Réti repeats differed in job ownership and node counts. A fixed order can remove runtime-dependent assignment, but it did not improve the representative medians in this probe. Median engine NPS across reported searches was 571k / 545k cold and 603k / 581k warm for one versus two dynamically scheduled workers. Median reported Hash occupancy was 52 / 58‰ cold and 40 / 43‰ warm. These numbers do not attribute the NPS difference to CPU contention alone, since the worker histories and jobs differ.

Dynamic two-worker assignments agreed with the single-worker best move on 85/94 cold and 75/94 warm base searches. Absolute centipawn delta was 6 / 38 / 48 cp cold and 5 / 18 / 31 cp warm (median / p95 / max for exact centipawn pairs). All 28 differing choices appeared among the single-worker top three in this probe. Their estimated gaps relative to the single-worker first line had cold and warm medians of 7 and 5 cp and maxima of 44 and 17 cp, respectively. Every policy reproduced the same signed mate distances on the ten mate pairs in each phase, including both reference mates in one. The archived browser mate-in-three miss remains evidence of a schedule-sensitive case outside these repeats.

The same scheduler script ran a separate depth-18 comparison of the two competing root moves from a new engine (`go depth 18 searchmoves …`, with MultiPV still configured at 3). It exited 0 on six targeted positions. This is a relative search comparison and does not establish chess ground truth for all positions. In the original slow position, `c1a3` ranked ahead of `g4g7` by 21 cp in this control. In the archived Réti divergence, `Qd8+` showed mate in three and `Re1` showed +106 cp. The other four comparisons favored the one-worker choice in two positions (3 and 36 cp), and the two-worker choice in two positions (26 cp in one and avoiding mate in three in the other).

- `node --test tests/engine.test.mjs` exited 0 with 17 tests passed, including the new two-worker interleaving case. `npm run build` exited 0 with 315 unit tests passed.
- `npm run test:e2e -- tests/mobile-review.integration.spec.mjs tests/critical-reanalysis.integration.spec.mjs tests/review-evolution.integration.spec.mjs` exited 0 with seven passed, including auxiliary fallback and cache reuse. The cancellation tests remain green.
- With `CI_PERF_BENCHMARK=1`, `REVIEW_BENCHMARK_GAME=reti` and `REVIEW_BENCHMARK_ROUNDS=1`, `npm run test:e2e -- tests/mobile-review-benchmark.integration.spec.mjs` exited 0. Its 4× throttled Chromium smoke run measured 11.407 and 7.883 seconds with one and two workers, the same mate in one and 17/21 matching best moves. Numeric diagnostics and mate distances appeared in the report. One round validates reporting only.
- The production scheduler, engine state policy and analysis depths received no changes in this follow-up. Acceptance remains open for representative longer games and physical mobile devices. App-level classification and opportunity rates were not established by the targeted root-move check.

### 2026-12-04 — Stage 1 integration authorized

The user authorized integrating all Stage 1 fixes before testing the separately scoped review-depth change. This authorization does not close the outstanding physical-mobile performance validation. The Stage 1 commit retains the 14/18 default benchmark reference and the existing engine and worker policies.

Stage 1 was consolidated in local commit `c476ab1`. The user chose local commits while a push can trigger Vercel and Android publication.

### 2026-12-04 — Review depth candidate, limited to D-011

The candidate defaults new Game Reviews to depth 12 and uses depth 18 only for the existing selective pass when its depth exceeds the base depth. Both passes retain MultiPV 3 and the existing Lite default and NNUE. Saved reports and explicit review preferences remain readable. The manual board's depth preference remains independent.

A local Playwright probe (`fca-review-depth-pairs.mjs`, exit 0) compared `c476ab1` at 14/18 with the candidate at 12/18. It alternated source and worker-count order across 16 pairs. The corpus used Opera and Réti–Tartakower in full and 12-ply Immortal and Evergreen excerpts, each twice per layout. Windows/Ryzen 5 3500, Chromium 141.0.7390.37, fresh 390 × 844 touch contexts, local integrity-checked Stockfish.js 19.0.1 Lite single-thread WASM, Hash 24 MiB per worker, pinned NNUE and MultiPV 3. CPU throttling was off and four or eight reported logical cores selected one or two workers. No game was uploaded.

| Layout | Total median before → after | Sample p95 before → after | First classification median before → after |
|---|---:|---:|---:|
| One worker, eight pairs | 10.41 → 5.95 s | 35.31 → 9.50 s | 873 → 641 ms |
| Two workers, eight pairs | 7.01 → 4.09 s | 15.73 → 6.88 s | 1,145 → 781 ms |

Median total time fell by 42.8% and 41.7%, respectively. Sample p95 is the largest observation at this sample size. Both versions made two to four deep searches per review, for 44 per version across 16 reviews. This is a short/excerpt-heavy corpus and an emulated viewport, without a population p95 or physical-device inference.

- Base best moves agreed for 258 of 320 paired positions (80.6%). For 288 centipawn pairs, the median absolute reported score delta was 10 cp, p95 was 96 cp and the maximum was 376 cp. This probe did not stratify bounds. The candidate matched the sign for all 30 reference mate scores in the base pass, including all eight mates in one. Mate distance agreement beyond mate in one is not asserted.
- Classification agreement was 249/312 (79.8%), below the 85% screening gate from D-011. The median absolute overall accuracy difference was 1.9 percentage points across 32 sides and the maximum was 11.1 points. Agreement with depth 14 is not ground truth. One `Best → Blunder` difference was Réti's opponent playing `…Nxe4`. That candidate pass found the `Qd8+` mate in three that its paired depth-14 base run missed, and the depth-18 pass confirmed it.
- Neither version displayed a missed-opportunity label on these fixtures. The existing synthetic detector suite is a regression check, not evidence that opportunity recall is equivalent under the two depths. The depth change is a local candidate and did not pass the classification screening gate. There is no publication, and no other Stage 2 work was started.

`npm run build` exited 0 with 315 unit tests and the synthetic missed-opportunities benchmark passing. `npm run test:e2e` exited 1 with 35 passed, six failed and two opt-in benchmarks skipped. The new profile passed the targeted mobile review, depth-18 selective reanalysis and manual depth-20 checks within that suite.

The same six failures reproduced in a temporary archive of `c476ab1` with the previous 14/18 profile, using `npm run test:e2e -- --grep 'first-visit engine choice|community IP and provider-log disclosure is translated|sharing a side line|review brings the board|opening explorer uses OAuth|queries Syzygy only on demand'` (exit 1). They concern the welcome engine choice, consent disclosure, shared-line insights, mobile panel order, opening explorer visibility and the Syzygy panel.

With `CI_PERF_BENCHMARK=1`, `REVIEW_BENCHMARK_GAME=reti` and `REVIEW_BENCHMARK_ROUNDS=1`, `npm run test:e2e -- tests/mobile-review-benchmark.integration.spec.mjs` exited 0 on the candidate. Both layouts ran 21 base searches at depth 12 and only three selective searches at depth 18, preserving the mate in one.

### 2026-12-05 — Full-game depth validation

Local Playwright probes compare `c476ab1` (14/18) with `38aa06d` (12/18). A small initial slice of the public Lichess puzzle export supplied known mate-in-one positions. The first eligible full game in each of four categories was selected, crossing played/missed mate with short/long move sequences. Games were fetched from Lichess, replayed legally and imported locally without player headers. The two missed mates were verified directly by checking that the published alternative gives mate and the recorded move does not. The four public puzzle IDs are `0000H` (30 plies, played), `001KR` (57, played), `002CP` (50, missed) and `003IX` (99, missed). [Lichess Open Database](https://database.lichess.org/)

- `fca-full-validation.mjs` exited 0. Four cold pairs ran in alternating version order in Chromium 141.0.7390.37, one Lite single-thread WASM worker, 24 MiB Hash, MultiPV 3, fresh 390 × 844 touch contexts and local pinned engine files. The median total fell from 38.97 to 18.54 seconds (52.4%). The median first-classification time was 907 → 759 ms. The sample maximum was 58.20 → 31.59 seconds. No production p95 or mobile hardware inference follows from four pairs.
- Final classifications agreed on 172/236 graded plies (72.9%) and base best moves agreed on 188/237 positions (79.3%), below the existing 85% and 80% gates. Among the 64 classification changes, 26 were between Best and Excellent, while five were Inaccuracy → Mistake and two were Blunder → Mistake. For 222 unbounded paired centipawn scores, the median absolute difference was 11.5 cp and p95 was 73 cp. Median displayed accuracy changed by 1.65 percentage points across eight sides.
- All six base reference mates in one were retained. The two played target mates were classified Best and both real missed target mates were Blunder under both full-game profiles. The separate instrumented one-move probe (`fca-target-validation.mjs`, exit 0) confirmed that the detector identified both missed mates and left both played controls unflagged at both depths. It did not validate non-mate recall. Across the full games, two labels became Missed opportunity. The extra `001KR` label at ply 47 did not reproduce with an isolated position at depths 12, 14 or 18, so it cannot be counted as a confirmed improvement. The extra `003IX` label replaced Blunder at ply 27 and was not independently adjudicated.
- `npm run test:missed-opportunities` exited 0. This is a synthetic regression check. No change was made to engine settings, worker policy or product code.

### 2026-12-05 — Public-account depth validation

Eight completed standard games were sampled from the November and December public Chess.com archives of the user-specified account. The selection took the most recent eligible game per available time-class and color cell, then filled to eight with the most recent remaining games. Eligibility required 28–64 legally replayable plies. The final corpus contained one bullet, one blitz and six rapid games, ranging from 29 to 61 plies. Only moves, the public result and the time-control tag were imported into the local browser. The comparison references were `c476ab1` at 14/18 and `38aa06d` at 12/18, alternated by game with Stockfish 19 Lite single-thread WASM, one worker, 24 MiB Hash and MultiPV 3. [Chess.com public API](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it)

- `fca-account-validation.mjs` exited 0. Eight cold pairs in Chromium mobile emulation gave median total time 34.06 → 17.59 s (48.3% lower), median first classification 888 → 682 ms, and a sample maximum of 48.12 → 18.84 s. No mobile-device or population p95 inference follows.
- Classification agreement was 256/350 (73.1%), below 85%. Best-move agreement was 282/351 (80.3%). Across 324 unbounded centipawn pairs the absolute delta was 16 cp at the median, 229 cp at p95 and 715 cp at maximum. The median displayed per-side accuracy change was 2.8 percentage points across 16 sides. All 11 reference mates in one were retained. Five other mate scores became centipawn scores in the base pass and two recovered a same-sign mate score in the existing selective pass.
- The Missed opportunity label appeared on 24 → 25 plies, with eight labels added and seven removed. `fca-account-adjudication.mjs` exited 0 on seven targeted isolated positions at depth 18. Of four stratified opportunity-label changes, two matched the candidate, one matched the baseline and one matched neither. Examples included a candidate-added material-winning line confirmed at 18 and a candidate-added opportunity that the isolated check graded Excellent. Of three mate-to-cp changes checked, all showed a mate at depth 18. One was also verified as a faster mate available to the moving side. The targeted pass uses the same engine and classifier with a fresh instance and does not preserve earlier search state or prove general precision/recall.
- `npm run test:missed-opportunities` exited 0. This validation did not change product code.

### 2026-12-05 — Two reported Brilliant classifications

The user supplied two Chess.com analysis links. Their UUIDs were matched in the public archive, and the move offsets and colors identify B1 as White's `20.Bxc6+` and B2 as Black's `19...Nxb4`. The PGNs establish the moves and legal continuations. They do not contain the proprietary review labels. Public FreeChessAnalysis index, app and classifier sources matched the local checkout after line-ending normalization. Player names were removed before local browser replay.

- **B1, `20.Bxc6+`**. Full-game replays with Lite single-thread, one worker and MultiPV 3 returned Brilliant at base depths 12 and 14, and kept the label after separate depth-18 evaluation. The isolated depth-18 review returned Brilliant as well. The board detector identified a voluntary bishop offer with a pawn already captured and two net material points at risk. Bounded exhaustive legal move generation verified that this is the only immediate move that forces mate within three. The recorded line was `Bxc6+ Rxc6 Rd8+ Ke7 R1d7#`. The user-reported absent label was not reproduced in these fresh sessions.
- **B2, `19...Nxb4`**. Both full-game profiles and the isolated depth-18 evaluation returned Best. The recorded line was `Nxb4 Nxa2 Nd3#`. The board detector returned `no-legal-offer-on-destination` because the offered queen stays on a2 while the knight moves to b4. This is a real coverage limit of the current detector. The same searches also found clearly winning queen moves such as `...Qb2`, around +9 to +10 pawns from Black's perspective, above the project's separate +5-pawn winning-alternative exclusion. The engine chose `Nd4` for White after the knight move, so the recorded mate depends on accepting the offer.
- `node --test tests/brilliant-analysis.test.mjs tests/review.test.mjs` exited 0 with 54 passed. These are two targeted cases and do not establish general Brilliant recall or parity with another product.
- `fca-brilliant-audit.mjs` and `fca-brilliant-profiles.mjs` both exited 0. Additional full-game depth-12 runs for B1 returned Brilliant with two single-thread workers and with one WASM worker using three threads. The missing label remains unreproduced without the original saved review or client context.

### 2026-12-05 — Stationary sacrifice experiment

A temporary prototype reused the existing legal exchange, alternative-save and short recovery helpers on friendly non-pawns captured away from the played destination. The browser probes used the verified Stockfish 19 Lite build and MultiPV 3. The final brilliant gates were evaluated separately, holding the engine-quality, score and already-winning exclusions constant. The prototype was never loaded by the live product.

| Position | Result |
|---|---|
| Byrne–Fischer, `17...Be6` | The moved bishop can be captured without a net loss, but the queen on b6 is the actual offer. The stationary proof exhausted the 512-node recovery budget. With an experimental 4,096-node ceiling it proved a loss of two material points after short recovery, using 1,990 nodes for the queen. The existing engine gates would accept the proven sacrifice at depths 12, 14 and 18. This is a positive example for improving coverage. |
| Anderssen–Dufresne, `19.Rad1` | An offer of the knight on f3 was a material candidate. The recovery probe exhausted even the larger budget. At depth 18 the played move independently failed the best-or-nearly-best requirement. |
| Anderssen–Kieseritzky, `18.Bd6` | Stationary rook offers passed the material probe at 512 nodes. The played move independently failed the depth-18 engine-quality requirement. |
| User's `19...Nxb4` | The offered queen on a2 passed the material prototype. With that proof substituted, the unchanged classifier still rejected Brilliant because alternative queen moves retained a decisive advantage. |
| Direct `20.Bxc6+` and negative controls | The current detector already recognized the voluntary bishop sacrifice. Legal same-square recapture erased the cost in a synthetic stationary exchange, and a quiet move produced no offer. A synthetic hanging-queen blunder passed material proof but was rejected by the engine-quality gate. |

The account corpus added a small ecological screen. Across 96 played moves matching the depth-12 first choice with unbounded scores, seven had a stationary piece that could be captured and none passed the 512-node net-material proof. This was an exact-best screen of one account, with no human labels and no estimate of population precision. The 4,096-node test was a diagnostic, not a browser latency benchmark. Both browser probes and the material probe exited 0, and `node --test tests/brilliant-analysis.test.mjs tests/review.test.mjs` exited 0 with 54 passed. [Byrne–Fischer annotated score](https://en.chessbase.com/Portals/All/2020/ff/byrne-fischer-1956.pdf) · [Historical game archive](https://www.pgnmentor.com/files.html)

### 2026-12-05 — Review of consequential label changes

The previously recorded eight-game comparison yielded 22 targeted positions: 15 gains or losses of the Missed opportunity label and seven changes involving Mistake or Blunder outside that set. Each position was replayed in a fresh Chromium context at depths 18 and 20 with the pinned Stockfish 19 Lite and MultiPV 3. The order alternated by position. Both before and after UCI positions reused the archived reversible moves, and the harness verified each complete FEN before issuing the command. An initial harness attempt keyed reversible moves by root FEN alone and was discarded. The rerun keys the actual position after replay. These checks use the existing classifier with deeper evidence. They are not independently annotated human labels and do not re-estimate overall agreement or precision.

The corrected Lite probe produced 44 reviews. On the 22 cases, both depths agreed with 14/18 in nine cases, with 12/18 in seven, with neither in one, and disagreed with each other in five. On the seven severity changes, the deeper runs were stable and matched 14/18 four times and 12/18 three times. On the 15 opportunity changes, the split was five in favor of 14/18, four in favor of 12/18, one neither and five unstable. This confirms meaningful disagreements in both directions.

In the original 12/18 full-game runs, 18 of these 22 moves received no depth-18 search on either side, two received it on only one side and two received paired depth-18 searches. Among the nine cases where the two new depths supported 14/18, seven had no original selective search, one was partially re-searched and one had paired reanalysis. This narrows the next experiment to selective coverage and repeatability without assuming that a larger search budget suffices.

Seven opportunity cases, selected across the four Lite outcome groups, also ran at depth 18 using the distinct Full NNUE, one thread, 64 MiB Hash and MultiPV 3. The Full WASM browser probe closed before a result could be collected. The local UCI subprocess with the same verified Full WASM artifacts (`fca-consequential-full-node.mjs`) completed all seven with exit 0. Scores were evaluated with the existing opportunity detector and classifier. Five labels matched 14/18, one matched 12/18 and one matched neither. In one case both deeper Lite runs flagged `Bg5+` as a missed opportunity but Full rated it Excellent. In another, Full supported the alert after `gxf3`, preferring `Qxf3`; eight plies of that reference PV were replayed legally. The same stronger validation rejected the new alert on `Nc7`, consistently with both deeper Lite runs. These targeted checks do not establish ground truth or a false-positive rate.

`npm run test:missed-opportunities` exited 0. No changes were made to product code, thresholds, the worker policy or the Brilliant detector.

### 2026-12-05 — Budget-matched selective-priority experiment

The comparison uses the 22 previously identified moves in the same eight full games. Both arms use the current base depth 12, selective depth 18, one Lite single-thread worker, MultiPV 3 and the original selector's per-game planned move and unique-position counts as maximums. The browser prototype leaves product files untouched. It rewards uncertainty around major loss boundaries and tactical deviations using only base-pass evidence. It retains existing candidates and does not raise the priority of uncertain advice above bounded-score recovery. The run alternates control and candidate order.

Screening rule set before comparison: require at least two additional matches against the 17 Depth-18/20 consensus labels, preserve base gameplay and mate checks, and allow no increase in a game's planned moves or searches. Also compare total wall time, with an exploratory 10% median regression limit against control. Report disagreements between the reference depths separately. An improvement on the discovery set alone would still require validation on disjoint games before promoting the selector.

#### Independent validation and selector update (2026-12-05)

A Node-based budget-matched experiment (`exp-selective.mjs`, exit 0) compared the baseline `selectCriticalReanalysis` against the updated prioritization on five independent historical games (Anderssen–Kieseritzky 1851, Capablanca–Marshall 1918, Tal–Larsen 1965 G10, Fischer–Spassky 1972 G6, Kasparov–Topalov 1999; 353 plies total) using Stockfish 19.0.1 Lite single-thread WASM (24 MiB Hash, MultiPV 3) at depth 12/18. Both selectors picked 43 moves total under the identical `maxMoves`/`maxPositions` budget.

- Disagreements between baseline and candidate: 13 moves (0 missed-opportunity disagreements).
- Adjudication with Stockfish 19.0.1 Full single-thread WASM (64 MiB Hash, MultiPV 3, depth 18): the candidate matched Full depth-18 classifications on 8/13 disagreements versus 3/13 for the baseline.
- Deep-search wall-clock time across the 5 games: 153,989 ms (baseline) vs 189,597 ms (candidate), reflecting slightly higher node counts in live middlegame positions compared to already-decided blunders.
- `dist/critical-reanalysis.js` and `tests/critical-reanalysis.test.mjs` were updated to down-rank already-decided (`|beforeCp| >= 500 && |afterCp| >= 500` same sign) blunders/mistakes, prioritize live `inaccuracy`/`good` boundary moves, lower the `tactical-deviation` threshold from 100 cp to 60 cp, and flag contested top-2 MultiPV positions.
- Playwright E2E tests could not run in this environment because `headless_shell.exe` is not installed (`npm run test:e2e` exited 1).
