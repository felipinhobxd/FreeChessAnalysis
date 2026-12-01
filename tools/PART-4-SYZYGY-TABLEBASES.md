# Part 4 · Syzygy endgame tablebases

## Purpose

The review panel can query the public Lichess Syzygy tablebase service for a selected standard-chess position. It is a separate endgame reference, not a replacement for Stockfish: it does not alter the engine evaluations, move classifications, accuracy, or the review search depth.

The user must click **Query Syzygy**. No position is sent automatically while browsing through a game. Only the selected position's FEN is sent; the PGN, player names, game history, and account details are not sent.

## Coverage and eligibility

- The public Lichess standard tablebase covers positions with up to seven pieces, including kings.
- The current position must have exactly one king per side, no castling rights, and no en-passant target.
- Positions with more than seven pieces are not queried. Positions with castling rights or an en-passant target remain visible with an explanation rather than being sent to the service.
- DTZ (distance to zeroing move), precise DTZ, and DTC are shown when supplied. DTM (distance to mate) is not available for seven-piece positions.
- The category is shown without collapsing Syzygy's nuanced categories into a simple win/draw/loss. In particular, `cursed-win` and `blessed-loss` represent draws under the 50-move rule; `syzygy-win/loss` and `maybe-win/loss` convey uncertainty about whether the 50-move rule can be satisfied.
- Candidate move categories are displayed from the perspective of the player making that move. A candidate is applied only after local chess.js confirms that the UCI move is legal and the selected FEN has not changed.
- The complete legal candidate list returned by the service is retained for comparison; the interface still displays only its five highest-ranked moves. Stockfish's best move is compared by list rank, category and precise/rounded DTZ. Matching rounded DTZ without precise DTZ is explicitly not described as an exact tie.

## Availability and privacy

The integration uses the free, unauthenticated Lichess tablebase endpoint:

- Base URL: `https://tablebase.lichess.org`
- Standard chess: `GET /standard?fen=...`
- The FEN's spaces are serialized as underscores in the query value, as expected by the endpoint.
- No API token, OAuth login, server-side proxy, or paid service is required.
- The browser connects directly to the official tablebase host. The site's Content Security Policy allows only that exact additional origin in `connect-src`.

The cache is stored locally in the browser for 30 days and capped at 80 entries. There is one active lookup at a time in an app instance. When the service returns HTTP 429, the client persists a 60-second cooldown from the response time and disables retry until it expires. Cached positions remain available during a cooldown.

The tablebase service is maintained by Lichess and remains an external dependency. Network errors or an uncovered position do not block the board, Stockfish, or the rest of the review.

## Validation

Unit tests cover FEN eligibility, the seven-piece boundary, unsupported castling/en-passant positions, response normalization, WDL categories, DTZ/DTM fields, full-list retention, Stockfish comparison outcomes, caching, 404 responses, serialization, and persistent 429 cooldown.

The Playwright test stubs the official endpoint, checks that no request happens before the user clicks, verifies the requested FEN and absence of Authorization credentials, and confirms that a returned legal continuation is applied to the board. The browser test does not use a live account or claim to validate live upstream availability.

## Official references

- [Lichess tablebase API specification](https://github.com/lichess-org/api/blob/master/doc/specs/tablebase.yaml)
- [Lichess API usage guidelines](https://github.com/lichess-org/api)
