# Tests, benchmarks and acceptance criteria

## General
- Baseline and candidate must use identical fixtures, engine/network, options, limits, MultiPV, device/runtime and comparable thermal conditions.
- Separate cold-start, warm-start and repeated-review scenarios.
- Report sample size and environment. Use median and p95, not only averages.
- Unavailable metrics must be labelled unavailable, not estimated.
- Unit/synthetic tests do not prove real-world model accuracy; distinguish unit, integration, benchmark and external-validation evidence.

## Performance metrics
Measure where practical: total review time; time to first useful result; median/p95 across representative PGNs; positions/plies per second; nodes/nps; engine/NNUE load and worker startup; worker/thread count, hash, MultiPV and limits; memory and UI long tasks; desktop/mobile separately; cache hit and duplicate work avoided.

## Workload
Use deterministic legal PGNs covering short/long, quiet/tactical, forced moves, mates, promotion, castling, en passant, endgames, Syzygy eligible/ineligible positions, and games that do/do not trigger deep reanalysis. Prefer real PGNs to random positions alone. Record fixture source/license.

## Analysis correctness
Check best-move/score consistency under compatible settings; retain base results separately from deeper results; reject incomplete/bounded scores as exact evidence; prevent stale/cancelled results overwriting active reviews; test cache compatibility; opening transpositions/theory exit; Syzygy eligibility/WDL/50-move/429/fallback; White and mover perspectives.

## Statistical correctness
Test neutral/positive/negative cp, clamping, mates, terminal/drawn states, missing scores, both colors; aggregation window boundaries, volatility edge cases and harmonic mean; forced-move handling; classification positive and negative fixtures; player-disjoint splits, cross-split exclusion, baseline comparison, calibration and uncertainty outside supported domain.

## Acceptance gates
A stage is accepted only if:
1. It addresses a measured issue or approved capability.
2. Existing features and unrelated user work are preserved.
3. Relevant tests pass or blockers are reported with evidence.
4. Benchmarks use equivalent conditions and measured outcomes.
5. No meaningful regression in quality/reliability is found on reference workloads.
6. Model claims have independent validation appropriate to the claim.
7. execution/STATUS.md and DECISIONS.md record real outcomes.
8. Work stops for authorization before the next stage.

Do not invent numeric targets after seeing results. Propose a speedup target or regression tolerance before the final comparison if one is needed.
