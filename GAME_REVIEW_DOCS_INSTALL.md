# FreeChessAnalysis — Game Review documentation package

Extract the ZIP into the root of the FreeChessAnalysis repository, preserving directories. It adds root AGENTS.md, docs/game-review/ and prompts/game-review/.

The package links to existing tools/*.md research instead of copying it. It is designed for the inspected main-branch baseline; current code/tests/reports take precedence.

To start Stage 1, open Codex at the repository root and send prompts/game-review/START_STAGE_1.md. To continue, use prompts/game-review/CONTINUE_STAGE.md and explicitly authorize one stage.

AGENTS.md contains stable rules; docs/game-review/spec contains stage requirements; docs/game-review/execution stores actual status and decisions. This package itself does not authorize code changes, commits, pushes or deployments.
