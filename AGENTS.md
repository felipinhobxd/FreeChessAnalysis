# AGENTS.md — FreeChessAnalysis

## Working principles
- Treat current source code, tests, build scripts, runtime behavior and newest research as the source of truth. A spec is intent, not proof.
- Before editing, inspect git status, branch, latest commit and relevant source/tests. Preserve user changes; never reset, clean or discard work.
- Prefer the smallest demonstrated fix. Extend existing modules instead of creating parallel systems.
- Do not create branches, commits, push, merge or deploy unless explicitly authorized.
- Do not claim equivalence with Chess.com, Lichess, CAPS2 or proprietary algorithms. Describe project models as independent approximations with evidence and limitations.

## Project constraints
- Preserve Stockfish 19 Lite as the default Game Review engine unless explicitly authorized otherwise.
- Keep the product free; no paid APIs, paid engine services, recurring infrastructure costs or mandatory external analysis services.
- Preserve browser-first architecture, Vercel compatibility, mobile behavior and Supabase consent/privacy rules.
- Treat free third-party services as external dependencies, not unlimited infrastructure. Respect terms, rate limits, privacy and availability.
- Do not upload PGNs, identifying player data or review details unless existing explicit consent and data-minimization rules permit it.
- Do not change UI, classifications, calibration coefficients, thresholds, schemas or production model artifacts unless required by the approved task and supported by validation.

## Game Review docs
Start at docs/game-review/README.md. Read the current stage specification and only relevant supporting documents.
- Stage 1: docs/game-review/spec/02_STAGE_1_PERFORMANCE.md
- Stage 2: docs/game-review/spec/03_STAGE_2_ANALYSIS_PIPELINE.md
- Stage 3: docs/game-review/spec/04_STAGE_3_ACCURACY_CLASSIFICATION.md
- Stage 4: docs/game-review/spec/05_STAGE_4_ESTIMATED_RATING.md
- Acceptance: docs/game-review/spec/06_TESTS_AND_ACCEPTANCE.md
- Progress: docs/game-review/execution/STATUS.md
- Decisions: docs/game-review/execution/DECISIONS.md
Existing tools/*.md research is project history. Consult relevant originals; do not duplicate or replace newer code results with stale reports.

## Validation
- package.json declares Node.js 24.x.
- npm test runs Node tests and the missed-opportunities benchmark script.
- npm run build runs vendor copying, syntax checks and tests.
- npm run test:e2e runs Playwright; use when the required browser is available and relevant.
- Inspect package.json before relying on commands. Report exact commands and exit statuses; never claim an unrun test passed.
- Inspect build flow before editing generated files under dist/.

## Reporting
For non-trivial work, report diagnosed problem, files changed, decisions, commands/tests, measured before/after results, unverified areas, risks and work deliberately not done.
