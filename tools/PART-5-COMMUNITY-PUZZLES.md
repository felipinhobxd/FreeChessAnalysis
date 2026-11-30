# Part 5: Community puzzles

## Goal

Add a public puzzle mode without changing the existing puzzles generated from a user's reviewed games.

## First-version behavior

- The existing **From game** mode remains the local trainer for reviewed positions.
- **Community** loads the Lichess puzzle of the day or a puzzle by its Lichess ID / training URL.
- The browser consumes only the API's `puzzle` object: puzzle ID, FEN, solution moves, rating, play count, themes and last-move squares.
- The API's source-game object is ignored. Player names, player IDs, ratings, game PGN and game links are not shown, stored, or submitted.
- Legal user moves are checked against the published solution. The opponent's reply is played automatically between user moves.
- The user has three lives. Illegal moves do not consume a life; a legal move outside the solution does.
- Puzzle solving runs locally in the browser. There is no new database table, upload queue, account requirement, Supabase function, or consent prompt.
- The community puzzle mode does not add moves to the currently loaded game or modify its review.

## Data source and use

The public Lichess API documents the daily puzzle and puzzle-by-ID endpoints as unauthenticated reads. Lichess also publishes its complete puzzle database as a downloadable CSV and describes that puzzle database as public domain.

- API documentation: https://github.com/lichess-org/api
- Public puzzle database and data format: https://database.lichess.org/#puzzles

The current implementation uses the daily and by-ID API endpoints. It does not mirror or bulk-download the CSV database, and it does not enumerate puzzles through the API's random batch endpoints.

## Validation and privacy boundaries

Before a puzzle is shown, the client validates the ID, FEN, rating, UCI move encoding, and legality of the entire solution line. It deliberately discards the surrounding game object, so source-game metadata cannot enter the puzzle state.

The browser is an untrusted client, and this feature does not claim to authenticate the Lichess response beyond HTTPS or certify independent engine analysis. The remote source remains responsible for puzzle selection and published metadata.

## Tests

- Unit coverage validates response normalization, source-game metadata exclusion, invalid FEN / ID / UCI rejection, complete multi-move solutions, automatic opponent replies, wrong-move lives and illegal moves.
- Chromium E2E coverage mocks the public API and verifies daily-puzzle loading, URL-based puzzle lookup, interactive solving, source-game data exclusion and isolation from the loaded game.

## Current scope limits

The first version exposes the daily puzzle and direct puzzle-ID lookup. It does not yet include a local indexed library, filters by rating/theme, random offline selection, progress synchronization across devices, streaks, or leaderboards. Those would require a separate design and must not reuse consent for submitting reviewed games.

## Follow-up regression fixes

- Outside puzzle mode, left/right arrow keys bubble from focused board squares to the move-history navigation shortcut. In puzzle mode, all four arrow keys continue moving focus between squares.
- Puzzle hint highlighting is rendered on the animated piece sprite itself, not on the opaque board square above it. Fallback glyphs keep a square-based outline.
- Chromium E2E tests cover keyboard history navigation while a board square is focused and assert that a hinted piece sprite remains visible.
