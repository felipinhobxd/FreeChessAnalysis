# Stage 1 — Performance infrastructure

## Goal
Diagnose and improve actual Game Review latency and responsiveness while preserving review quality. This is not a permission to rewrite the engine architecture wholesale.

## Audit first
Inspect dist/engine.js, engine integrity/assets, dist/mobile-review.js, tests/mobile-review.test.mjs, review orchestration in dist/app.js, actual worker modules, tools/benchmark-review-pool.mjs, mobile/review benchmark workflows, package.json, vercel.json and tools/PERFORMANCE.md / tools/RESEARCH-STATUS.md.

Map the real topology: engine instances, threads per instance, worker lifetime, queue, warm reuse, search limits, hash, MultiPV, startup/download cost, NNUE readiness and mobile fallbacks. Verify the exact Lite asset and network are loaded.

## Baseline
Before changes, measure the same deterministic PGNs/positions with identical engine build, network, options, hash, limits, MultiPV, device/runtime and browser. Separate cold and warm runs. Report sample size and environment.

Measure where available:
- Total review time and time to first useful result.
- Median and p95 over short/long, tactical/positional games.
- Plies/positions per second, nodes/nps where exposed.
- Worker startup, engine load and NNUE readiness.
- Worker/thread count, hash, MultiPV and search limits.
- Memory and UI long tasks where reliably measurable.
- Desktop and mobile separately; cache hit and duplicate work.

Use real PGNs and include cases that do and do not trigger critical reanalysis. Random positions alone are insufficient.

## Evaluate candidate improvements
- Reuse warm engine workers; preserve recent warm-worker work on main.
- Bounded queue, cancellation, stale-request protection and priority for the active review.
- Adaptive worker pool based on measured CPU/memory headroom, including missing browser hardware hints.
- Compare multiple single-thread Lite instances with supported multithread WASM/native paths.
- Reserve resources for UI and mobile thermal/memory constraints.
- Cache compatible completed searches and deduplicate in-flight work.
- Reduce redundant initialization, NNUE loads and protocol handshakes only where safe.
- Profile PGN replay, SAN/UCI conversion, rendering and serialization; engine search may not be the only bottleneck.

Do not assume more workers are faster. Oversubscription, duplicated hash memory and thermal throttling may reduce throughput.

## Cache correctness
Key by complete position state (side, castling, en-passant, halfmove), relevant repetition/history context, engine binary/version/network, evaluation-affecting UCI options, Threads/Hash/MultiPV and search limit. Do not cache incomplete or interrupted results as complete. Keep base-pass and deep results distinguishable. FEN alone may not encode repetition history.

## Repository-specific guardrails
Lite already has a single-thread fallback and may select native or multithread WASM when supported. Mobile worker-count heuristics and benchmark-review-pool.mjs already exist. Audit their actual selection and benchmark limitations before changing them. Preserve existing engine profiles and warm worker reuse.

## Completion
Document actual topology and bottlenecks; record baseline; demonstrate comparable before/after metrics; check best-move/score consistency on reference positions; test cancellation, stale results, recovery and mobile fallback if touched; run relevant tests/build; update execution/STATUS.md and DECISIONS.md. Do not begin Stages 2–4.
