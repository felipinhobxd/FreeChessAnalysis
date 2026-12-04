# Game Review — Execution plan

Goal: improve Game Review through four separately authorized and measured stages. This plan is not permission to implement all stages.

| Stage | Scope | Gate |
|---|---|---|
| 1. Performance | Baseline, engine/NNUE verification, worker scheduling/reuse, cache, cancellation, responsiveness | Stop for review |
| 2. Pipeline | Opening theory, Syzygy handling, selective deep reanalysis | Stop for review |
| 3. Accuracy/classification | Score perspective, accuracy aggregation, Expected Points and move labels | Stop for review |
| 4. Rating | Performance model, calibration, uncertainty and integration | Stop for review |

## Workflow
1. Inspect branch, working tree, latest commit and existing changes.
2. Read project rules, current stage spec, acceptance criteria and relevant local research.
3. Audit source and tests.
4. Establish comparable baseline where behavior/performance changes.
5. Present a brief plan and risks.
6. Implement only the authorized stage.
7. Run relevant tests and comparable benchmarks.
8. Update STATUS.md and DECISIONS.md with verified evidence.
9. Report changed files, decisions, test results, metrics and caveats.
10. Stop and wait for authorization.

## Guardrails
No automatic stage progression, speculative rewrite, duplicate module, paid dependency, unvalidated model-threshold changes, push, merge or deployment.
