# 500,000 reviewed-game dataset plan

## What this collection is

The target is **500,000 distinct rated standard-chess games** discovered through the public Chess.com Published Data API. Only games for which the API already returns both game-level `accuracies` values are retained. The record includes the PGN, time class, both public ratings and both published accuracy values.

The API does not provide a bulk download of every reviewed game. Player archives must be discovered and requested one at a time. Country-player endpoints return recently active players, not a complete census. The `accuracies` object exists only when Chess.com previously calculated it. Reaching 500,000 is therefore a **collection target, not a guaranteed result**.

The collector samples all ISO country codes plus Chess.com-assigned regional codes, titled-player directories and leaderboards. It waits between requests, retries 429/5xx errors with backoff and deduplicates game records.

## Start or resume collection

Open GitHub Actions → **Collect 500k Chess.com-reviewed games** → Run workflow.

- The first run defaults to run ID `46209062252`, which contains the existing 2,500-game seed dataset.
- Keep the target at 500000, archive lookback at 12 months and serial account limit at 250 for the first chunks.
- After a successful run, copy the new run ID from the job summary into `resume_run_id` on the next manual run.
- Repeat until the job summary reaches the target or the available public sample stops growing. Do not run multiple collectors in parallel.

Each run restores the prior cumulative artifact, resumes its pseudonymized account list, deduplicates game URLs, and uploads the updated artifact. Artifacts are retained for 90 days, so resume the sequence before the previous artifact expires.

## Privacy and data handling

Before the cumulative artifact is written, public usernames and game URLs are replaced by stable SHA-256 pseudonyms, and identifying PGN tags (player names, ratings, profile URLs and game link) are removed. The separate numeric ratings remain because they are required for calibration and rating-conditioned comparisons.

This is **pseudonymization, not guaranteed anonymity**. A public game may still be matched by its move sequence. The source API itself is public, but the dataset should not be represented as anonymous.

## How the 500,000 games will be used

The full dataset is suitable for fitting the **game-level accuracy** approximation and measuring differences across Bullet, Blitz, Rapid, rating bands, game length and result. It is not necessary or practical to run Stockfish depth 14 on all 500,000 games.

For expensive engine-derived features and move-classification research, use a stratified sample across time class, rating, result and game length, with a separate player-disjoint holdout. Keep the engine-analysis cache separate from the raw accuracy dataset.

## Separate labels and limits

- **Accuracy:** The public API's two game-level percentages provide supervision, subject to selection bias because unreviewed games do not expose them.
- **Performance rating:** PGN rating is an observed rating anchor. The app's game-performance rating remains an estimate from engine-derived move quality. The public API does not expose an official Chess.com Game Review performance-rating label.
- **Brilliant / great / errors:** The public archive does not provide official per-move CAPS2 classifications. Those remain our own conservative engine-and-board-evidence classifications. More games do not turn them into official Chess.com labels.
- **Theory:** The bundled Lichess opening catalogue provides ECO positions and opening lines as a separate CC0 resource. It is not mixed into the Chess.com accuracy target.
- **CAPS2:** The formula is proprietary. Even a model with low held-out error is a calibrated approximation, never the official CAPS2 implementation.
