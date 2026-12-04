# Codex task — Start Game Review Stage 1 only

Work in the existing FreeChessAnalysis repository.

Read root AGENTS.md and docs/game-review/README.md. Then read:
- docs/game-review/spec/01_PROJECT_RULES.md
- docs/game-review/spec/02_STAGE_1_PERFORMANCE.md
- docs/game-review/spec/06_TESTS_AND_ACCEPTANCE.md
- Relevant local research named by the index, especially tools/PERFORMANCE.md, tools/RESEARCH-STATUS.md and tools/benchmark-review-pool.mjs.

Before editing, inspect git status --short --branch, current branch, latest commit, source/build flow, engine selection, worker lifecycle, review scheduler and relevant tests. Preserve all user changes.

## Task
1. Present a concise technical audit: actual architecture, measured bottlenecks, what already works and what remains uncertain.
2. Establish/verify a reproducible baseline using the same reference games/positions and engine settings that will be used after changes. Separate cold and warm timings.
3. Propose a small implementation plan with risks.
4. Implement Stage 1 only, following 02_STAGE_1_PERFORMANCE.md.
5. Run relevant tests/build checks and equivalent benchmarks.
6. Update execution/STATUS.md and DECISIONS.md with verified results.

## Hard limits
- Preserve Stockfish 19 Lite as default.
- Do not rebuild opening, Syzygy, accuracy/classification or rating systems in this task.
- Do not change unrelated UI, schemas, Supabase behavior or calibration thresholds.
- No new paid services or mandatory external analysis dependencies.
- Do not create a branch, commit, push, merge or deploy.
- Do not start Stages 2, 3 or 4.
- Do not invent metrics or claim speedup without equivalent before/after measurements.

Report changed files, design decisions, commands/tests and exit status, before/after metrics, quality-regression checks, risks and anything not measured.

Then STOP and wait for my explicit authorization: "pode ir para a próxima".
