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
