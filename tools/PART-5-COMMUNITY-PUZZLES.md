# Part 5: Community puzzle library

## Goal

Provide a large, ready-to-use public puzzle library while keeping the existing puzzles generated from a user's reviewed games completely separate.

## Local catalog

- The initial catalog contains **50,000 selected puzzles** from the official Lichess public puzzle database.
- Puzzles are split into five rating bands: 400–999, 1000–1399, 1400–1799, 1800–2199 and 2200–2400.
- The UI offers random puzzles, rating filters and common tactical/positional themes.
- The browser downloads only the selected static JSON shard and caches it for the current session. It does not request a new Lichess API puzzle for every exercise.
- Puzzles are selected without repetition until the available puzzles for the chosen filters have been exhausted. The daily puzzle and direct Lichess ID/link lookup remain available as additional entry points.
- The catalog is served as static files from the app deployment. It does not use Supabase, accounts, uploads, a new database table, or a new consent prompt.
- Solving a community puzzle never changes the currently loaded game, its review, or game-derived puzzles.

## Source, license and conversion

Lichess publishes its complete puzzle database as a downloadable CSV/Zstandard file and makes the data available under CC0/public-domain terms.

- Official database and format: https://database.lichess.org/#puzzles
- Official API documentation: https://github.com/lichess-org/api

The source CSV stores a FEN from before the first move in its Moves column. That first move belongs to the opponent. The catalog builder therefore:
1. Plays the first UCI move against the source FEN.
2. Stores the resulting FEN, which is now the solver's turn.
3. Stores the remaining UCI moves as the solution line.
4. Validates the full line with chess.js before the puzzle can enter a shard.

The generator streams the compressed database instead of extracting a multi-gigabyte CSV to disk. It selects a stratified sample across the rating bands, preferring puzzles with stronger popularity, play-count and rating-deviation signals. If a strict pool is too small, a documented relaxed fallback fills the target. The final output must contain exactly 50,000 legal puzzles or the workflow fails.

Only the puzzle ID, normalized FEN, UCI solution, rating, themes, previous move and play count are included. Source-game PGNs, URLs, player names, player IDs and player ratings are not copied into the catalog.

## Build and refresh

The GitHub Actions workflow .github/workflows/community-puzzle-catalog.yml downloads the official Lichess dump, installs the zstd decoder, runs tools/build-community-puzzle-catalog.mjs, and commits only the generated static shards and index. It supports manual execution. The monthly refresh schedule becomes active after this workflow reaches the repository's default branch; on that branch, updated static shards are proposed through a pull request. No source dump is committed to the repository.

## Validation and privacy

- Unit tests cover CSV parsing, the opponent-first-move conversion, FEN/solution legality, row normalization, rating/theme filtering and no-repeat selection.
- Chromium E2E coverage loads a mocked local catalog shard, solves a complete puzzle and verifies that no puzzle API request is required.
- API daily/ID responses continue to consume only the puzzle object. The accompanying game object, including players and PGN, is ignored.
- The browser is an untrusted client. This feature validates puzzle structure and legal move sequences, but does not claim that every published puzzle has been independently re-evaluated by Stockfish.

## Scope boundaries

There is no leaderboard, puzzle rating recalculation, cross-device progress synchronization, social profile, or streak system in this stage. Those features would require separate product and privacy decisions.
