# 500,000 reviewed-game dataset plan

## What this collection is

The target is **500,000 distinct rated standard-chess games** discovered through the public Chess.com Published Data API. Only games for which the API already returns both game-level `accuracies` values are retained. The record includes the PGN, time class, both public ratings and both published accuracy values.

The API does not provide a bulk download of every reviewed game. Player archives must be discovered and requested one at a time. Country-player endpoints return recently active players, not a complete census. The `accuracies` object exists only when Chess.com previously calculated it. Reaching 500,000 is therefore a **collection target, not a guaranteed result**.

The collector samples all ISO country codes plus Chess.com-assigned regional codes, titled-player directories and leaderboards. It waits between requests, retries 429/5xx errors with backoff and deduplicates game records.

## Start the automatic collection

Open GitHub Actions → **Collect 500k Chess.com-reviewed games** → **Run workflow**.

For the current collection sequence:

- The first automated run defaults to run ID `46214488624`, which is the in-progress manual batch started before automatic continuation was added. Start the new workflow only after that run has finished and produced its dataset artifact.
- Keep `target_games=500000`, `target_players=100000`, `months=12`, `per_player=100` and `max_scanned=250`.
- Leave `auto_continue=true`. The workflow will queue the next run itself after each successful batch, restoring the artifact from the immediately preceding run.
- You only need to launch the sequence once. Do not start multiple collectors in parallel.

The default safety limits are **500 automatic batches** and **3 consecutive batches without any increase in either accepted games or successfully scanned accounts**. The workflow also stops when it reaches the unique-game target or the configured player-account limit. Set `auto_continue=false` to run just one batch. The run summary explains exactly why the chain continued or stopped.

A failed collection does **not** automatically start another batch. The workflow still attempts to upload the most recent recoverable dataset, and the job summary shows the run ID. Inspect the failure before manually resuming from an artifact that was successfully uploaded.

## Resume or recover manually

If the chain stops because it reaches a safety limit, or if a run fails:

1. Open the last successful **Collect 500k Chess.com-reviewed games** run.
2. Confirm that it contains the `caps2-games-dataset` artifact.
3. Start the workflow again and set `resume_run_id` to that run ID.
4. Keep the same target and collection settings. Increase `max_auto_runs` only when you intentionally want a longer chain.

The artifact contains both the cumulative dataset and the automation state. The collector preserves its pseudonymized scanned-account set and deduplicates games across runs. The two newest dataset snapshots are retained; an older snapshot is pruned only after its replacement artifact has uploaded successfully. The latest artifact is retained for 30 days.

## Privacy and data handling

Before the cumulative artifact is written, public usernames and game URLs are replaced by stable SHA-256 pseudonyms, and identifying PGN tags (player names, ratings, profile URLs and game link) are removed. The separate numeric ratings remain because they are required for calibration and rating-conditioned comparisons.

This is **pseudonymization, not guaranteed anonymity**. A public game may still be matched by its move sequence. The source API itself is public, but the dataset should not be represented as anonymous.

## How the 500,000 games will be used

The full dataset is suitable for fitting the **game-level accuracy** approximation and measuring differences across Bullet, Blitz, Rapid, rating bands, game length and result. It is not necessary or practical to run Stockfish depth 14 on all 500,000 games.

Use the bounded research sampler rather than taking the first N records:

~~~powershell
npm run calibration:sample
npm run calibration:analyze:sample
npm run calibration:fit:sample
~~~

The default sample contains up to 1,500 games, selected with two streaming passes. It preserves the population's Bullet/Blitz/Rapid proportions, samples within rating, game-length and result strata, then allocates 70% of selected games to train and 30% to holdout. The same deterministic player-hash split used by the fitter is applied before selection; games whose two players fall into different partitions are excluded. Inverse-probability weights correct the stratum selection rates in the fit objective and reported errors.

The raw `.calibration/caps2-games.json` file is read-only during sampling. Sample games, Stockfish scores, reports and experimental model output use separate files under `.calibration/`. The sample commands do not touch the production `dist/caps2-model.js` or the active 500k collection workflow. Keep the engine-analysis cache separate from the raw accuracy dataset.

## Separate labels and limits

- **Accuracy:** The public API's two game-level percentages provide supervision, subject to selection bias because unreviewed games do not expose them.
- **Performance rating:** PGN rating is an observed rating anchor. The app's game-performance rating remains an estimate from engine-derived move quality. The public API does not expose an official Chess.com Game Review performance-rating label.
- **Brilliant / great / errors:** The public archive does not provide official per-move CAPS2 classifications. Those remain our own conservative engine-and-board-evidence classifications. More games do not turn them into official Chess.com labels.
- **Theory:** The bundled Lichess opening catalogue provides ECO positions and opening lines as a separate CC0 resource. It is not mixed into the Chess.com accuracy target.
- **CAPS2:** The formula is proprietary. Even a model with low held-out error is a calibrated approximation, never the official CAPS2 implementation.
