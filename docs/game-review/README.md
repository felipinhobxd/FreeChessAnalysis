# Game Review — Documentation index

## Purpose
Four independently authorized stages to improve review speed, analytical quality and statistical trustworthiness. This is not a greenfield project: inspect and reuse current modules, research and tests before designing anything new.

## Baseline inspected
Repository: felipinhobxd/FreeChessAnalysis. Branch: main. Commit: 5572a4366a85c09a8dc780be86c4bb0b43608a14 (Reuse warm Stockfish workers across batch reviews), inspected 2026-12-04. Verify paths against the current checkout.

| Area | Existing locations | Guidance |
|---|---|---|
| Engine config/fallback | dist/engine.js, engine integrity assets, package.json | Audit Lite, Full, Economy, native and WASM paths. |
| Mobile worker policy | dist/mobile-review.js, tests/mobile-review.test.mjs | Existing adaptive policy; measure before changing. |
| Worker benchmark | tools/benchmark-review-pool.mjs and mobile benchmark tests/workflows | Reuse and validate existing harnesses. |
| Local openings | data/openings/*.tsv, tools/build-opening-book.mjs, dist/opening-book.js, dist/opening-theory.js | Opening catalogue/theory already exist. Do not duplicate. |
| Opening Explorer | dist/opening-explorer*.js, tools/PART-3-OPENING-EXPLORER.md | Separate stats/explorer feature. |
| Critical reanalysis | dist/app.js, dist/critical-reanalysis.js, tools/PART-2-SELECTIVE-REANALYSIS.md | Selective deeper analysis exists; audit before redesign. |
| Classification/Expected Points | dist/review-classification.js, dist/expected-points-model.js, dist/move-classification.js | Project approximation, not official Chess.com model. |
| Accuracy calibration | dist/caps2-model.js, tools/CAPS2-CALIBRATION.md, tools/ACCURACY-DATASET-500K.md, tools/PART-1-VALIDATION-AUDIT.md | Existing pipeline/audits; do not assume historical holdouts are still untouched. |
| Performance rating | dist/game-rating.js, dist/performance-model.js, dist/blitz-model.js, tools/PERFORMANCE.md, tools/fit-game-rating.mjs | Distinguish PGN ratings from official Game Review labels. |
| Syzygy | dist/syzygy-tablebase.js, tools/PART-4-SYZYGY-TABLEBASES.md, tests/syzygy-tablebase.test.mjs | Existing user-initiated Lichess lookup, not local automatic tablebases. |
| Tests | tests/review.test.mjs and mobile/opening/rating/Syzygy/critical-reanalysis tests | Extend existing tests. |

## Local research to consult as relevant
tools/RESEARCH-STATUS.md; tools/PERFORMANCE.md; tools/CAPS2-CALIBRATION.md; tools/ACCURACY-DATASET-500K.md; tools/PART-1-VALIDATION-AUDIT.md; tools/PART-2-ACCURACY-CLASSIFICATION.md; tools/PART-2-SELECTIVE-REANALYSIS.md; tools/PART-3-OPENING-EXPLORER.md; tools/PART-3-BRILLIANT-DETECTION.md; tools/PART-4-SYZYGY-TABLEBASES.md; tools/MISSED-OPPORTUNITIES-BENCHMARK.md.

## Read by stage
- Stage 1: spec/01_PROJECT_RULES.md, spec/02_STAGE_1_PERFORMANCE.md, spec/06_TESTS_AND_ACCEPTANCE.md; tools/PERFORMANCE.md, tools/RESEARCH-STATUS.md, tools/benchmark-review-pool.mjs, engine/mobile/review modules and tests.
- Stage 2: spec/01_PROJECT_RULES.md, spec/03_STAGE_2_ANALYSIS_PIPELINE.md, spec/06_TESTS_AND_ACCEPTANCE.md; opening, critical-reanalysis and Syzygy code/docs/tests.
- Stage 3: spec/01_PROJECT_RULES.md, spec/04_STAGE_3_ACCURACY_CLASSIFICATION.md, spec/06_TESTS_AND_ACCEPTANCE.md; CAPS2, 500k dataset, validation audit, classification and accuracy models.
- Stage 4: spec/01_PROJECT_RULES.md, spec/05_STAGE_4_ESTIMATED_RATING.md, spec/06_TESTS_AND_ACCEPTANCE.md; PERFORMANCE.md and rating fit/split/validation scripts.

External primary references: spec/07_REFERENCES.md. Do not load every research document for every task.

## Gates and precedence
Only the explicitly authorized stage may be implemented. At stage end, update execution/STATUS.md and DECISIONS.md, report evidence, then stop.
Precedence: current code/runtime > tests and measured benchmarks > newest internal research > these specs > external tutorials. Explain conflicts before risky changes.
