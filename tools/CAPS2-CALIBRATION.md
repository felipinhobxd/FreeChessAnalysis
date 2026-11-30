# CAPS2-oriented calibration workflow

The Move by Move review cannot reproduce the private Chess.com CAPS2 implementation exactly. Chess.com publishes a game-level accuracy value in the Published Data API for games whose review has been generated, but it does not publish a complete official per-move score/label dataset. This workflow therefore trains a transparent approximation against the published game-level target.

## What the pipeline does

1. **Collect** rated standard Chess.com Bullet/Blitz/Rapid games with both players' published accuracy values and public PGNs. Games dated before 2023-01-01 are excluded to avoid mixing the previous accuracy regime. Collection is sequential, cached, resumable, and backs off on HTTP 429/5xx responses.
2. **Analyze** every position in each PGN with Stockfish 19 at a fixed depth. The cache records the engine score before and after every move, move color, and whether the move was forced. One thread is used for reproducibility.
3. **Fit** the win-probability slope, per-move decay, offset, aggregation method, and forced-move policy. The optimizer fits on training players only.
4. **Validate** against an untouched player-disjoint holdout. A game is included only when both players belong to the same split. This excludes cross-split games, guarantees that no player appears in both sets, and prevents the same game from leaking across train/test. The report includes MAE, RMSE, median absolute error, signed bias, ±1/±2/±5-point coverage, and Bullet/Blitz/Rapid breakdowns.
5. **Publish** a new dist/caps2-model.js only if the holdout improves over the provisional baseline by at least 0.3 accuracy points and the minimum training/holdout sample requirements are met. Otherwise the provisional production model is retained.

## Run on Windows

Install the local research dependency once:

~~~powershell
npm install
~~~

The calibration runner uses the same Stockfish.js 19.0.1 Lite single-threaded build and 24 MB hash setting as the application's default engine profile. The analysis command starts a bounded pool of independent Stockfish child processes. By default, it uses one worker fewer than the CPUs available to Node.js (five workers on a six-core/six-thread Ryzen 5 3500). For maximum throughput on that CPU, explicitly set `--workers 6`; each child runs one single-threaded engine. This saturates all six CPU cores and may make Windows less responsive while the run is active. The engine build, 24 MB Hash setting and per-position depth remain unchanged. The worker pool dynamically assigns games and writes each completed game to a resumable NDJSON journal before updating the final atomic analysis cache. A fatal worker failure stops new assignments while preserving completed games. For the large public-data collection, see [ACCURACY-DATASET-500K.md](./ACCURACY-DATASET-500K.md).

Collect a broad sample. The default command aims for 5,000 reviewed games and samples public player accounts across multiple Chess.com country directories and leaderboards:

~~~powershell
npm run calibration:collect
~~~

You can also set your own seed accounts, one username per line:

~~~powershell
node tools/calibrate-caps2.mjs collect --seed-file .\calibration-users.txt --games 5000 --players 1500 --months 3
~~~

Analyze the collected games with the same Stockfish.js 19.0.1 Lite single-threaded build as the application's default engine profile. The default review depth is 14:

~~~powershell
npm run calibration:analyze
~~~

### Recommended bounded, stratified research run

Do **not** send the complete 500,000-game corpus through Stockfish. Select a reproducible sample first:

~~~powershell
npm run calibration:sample
~~~

The sampler reads the cumulative artifact twice as a stream and writes a separate `.calibration/caps2-stratified-sample.json`; it never edits `.calibration/caps2-games.json`. It stratifies by Bullet/Blitz/Rapid, the existing deterministic player-hash split, average player-rating band, game length and result. Cross-split games are excluded, so no player can cross from training to holdout. The sample targets 70% training games and 30% holdout games within each time class.

The sample stores an inverse-probability `sampleWeight` for each selected game. The fitting objective and reported MAE/RMSE/bias use those weights to correct the unequal sampling rates. Reports also break down the holdout by time class, rating band, game length and result. This weighting is important: the intentionally larger holdout and minimum-per-stratum coverage must not silently turn into a different population mix.

Analyze only that sample with the application's Stockfish 19 Lite single-threaded engine at depth 14:

~~~powershell
npm run calibration:analyze:sample

# Optional: explicitly use all six CPU cores on a six-core machine
npm run calibration:analyze:sample -- --workers 6
~~~

Fit and validate the research model into the separate `.calibration` directory:

~~~powershell
npm run calibration:fit:sample
~~~

This writes `.calibration/caps2-stratified-report.json` and `.calibration/caps2-stratified-model.js`. It does not replace `dist/caps2-model.js`. Review the weighted, player-disjoint holdout metrics before deciding whether a larger sample is worth the engine time. The legacy sample defaults to 2,000 games. For the dedicated 10,000-game experiment, use the `calibration:sample:10k`, `calibration:analyze:10k`, and `calibration:fit:10k` scripts below. Its player-level partitions are 60% train, 20% validation, and 20% untouched final test. Do not use `--limit` as a sampling method: it takes the first pending records and is not stratified.

The analysis is cached after every ten games, so the command can be restarted. A sample fingerprint prevents a cache from a different sample being silently reused. Scores are normalized to White's point of view before the mover's expected-score loss is computed, including checkmate scores. Increase depth only when you intend to recalibrate the production app at that same depth.

For the original full-dataset path, the existing `calibration:analyze` and `calibration:fit` commands remain available. Use them only when you intentionally want to analyze every game in the configured input file.

Fit and validate:

~~~powershell
npm run calibration:fit
~~~

The tool writes the report to dist/caps2-calibration-report.json. If the independent holdout does not improve enough, the existing provisional model stays active. Review the report before committing the updated dist/caps2-model.js and dist/caps2-calibration-report.json.

### Dedicated 10,000-game experiment

The 10k path writes separate files and does not overwrite the previous 2k sample, analysis, report, or model. It reads the existing 500k cumulative source as a stream and leaves that source unchanged.

~~~powershell
npm run calibration:sample:10k
npm run calibration:analyze:10k -- --workers 6
npm run calibration:fit:10k
~~~

The sampler assigns each player deterministically to exactly one of three partitions (60/20/20). A game is kept only if both players belong to the same partition; cross-partition games are excluded. It then samples across time class, partition, rating band, game length and result, retaining inverse-probability weights. Expected sample counts are approximately 6,000 train, 2,000 validation and 2,000 final-test games, subject to available eligible data and integer stratum quotas.

The fitter optimizes parameters on training games, uses validation metrics to choose among optimizer starts, and evaluates the selected model exactly once on the untouched player-disjoint final test. The wider search grid covers winK 0.00100-0.00700 and decay 0.020-0.200; boundary warnings are recorded if the selected value reaches a grid edge. The final-test split is not used for parameter selection.

For a six-core/six-thread Ryzen 5 3500, `--workers 6` runs six independent single-threaded Stockfish processes and is the maximum supported worker count. It will keep all CPU cores busy; close heavy applications and expect the PC to be less responsive during analysis. The RX 570 is not used by this Stockfish CPU analysis.

## Data and interpretation limits

- The Chess.com API supplies a single accuracy number for each side of a reviewed game, not official accuracy for each move. The engine-derived move scores are training features, not ground-truth Chess.com move labels.
- Game Review availability creates selection bias: the public API does not include an accuracy field for every game.
- Chess.com accuracy is a game-level percentage, so the fit optimizes agreement at the game level. Per-move categories remain separate heuristics.
- Bullet, Blitz and Rapid use separate accuracy curves. A Bullet performance-rating reference is published only after its own independent sample and holdout are sufficient.
- The split deliberately excludes games where the two players land in different partitions. This reduces sample size but ensures player identities and game records do not cross the train/holdout boundary.
- Use at least 1,000 training player-sides, 200 holdout player-sides, and 100 holdout players. Larger and more diverse samples are strongly preferred.
- The reported holdout metrics are the quality test. Training error alone must never be presented as evidence of accuracy.
- CAPS2 is proprietary. Even a good fit should be described as "Chess.com-calibrated approximation", never as the official CAPS2 formula.

## Public references

- [Chess.com Published Data API](https://www.chess.com/news/view/published-data-api)
- [Chess.com accuracy methodology](https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis-determined)
- [TxClaudes calibration approach](https://github.com/TxClaudes/chess/blob/main/tools/calibrate.py)
- [Ginzoh Chess.com rating curves and 16k-game study](https://github.com/Ginzoh/chess-review/blob/main/public/js/rating.js)
