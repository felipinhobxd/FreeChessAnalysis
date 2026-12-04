# Codex task — Continue Game Review with one authorized stage

I explicitly authorize Stage [INSERT NUMBER] of the FreeChessAnalysis Game Review plan. This is not authorization for any other stage.

Read:
- Root AGENTS.md and docs/game-review/README.md.
- docs/game-review/spec/01_PROJECT_RULES.md.
- The single authorized stage spec:
  - Stage 2: docs/game-review/spec/03_STAGE_2_ANALYSIS_PIPELINE.md
  - Stage 3: docs/game-review/spec/04_STAGE_3_ACCURACY_CLASSIFICATION.md
  - Stage 4: docs/game-review/spec/05_STAGE_4_ESTIMATED_RATING.md
- docs/game-review/spec/06_TESTS_AND_ACCEPTANCE.md.
- Relevant research/code files listed by the index.
- docs/game-review/execution/STATUS.md, PLAN.md and DECISIONS.md.

Inspect the current working tree, branch, latest commit and previous stage results. Confirm prerequisites. If current code contradicts the spec or a prerequisite is missing, explain the conflict before risky changes.

Implement only the explicitly authorized stage. Preserve Stockfish 19 Lite default, existing functionality, user changes, free operation, mobile behavior, Vercel compatibility and privacy/consent rules. Do not create duplicates. Do not push, merge, commit or deploy unless separately authorized.

Run relevant tests and benchmarks. Update STATUS.md and DECISIONS.md with verified evidence. Report changed files, actual metrics, command/exit status, limitations and incomplete work.

Stop at the end and wait for the next explicit authorization.
