# Stage 4 — Estimated game performance rating

## Goal
Provide a useful estimate of the performance shown in one game, with calibrated uncertainty and explicit limitations. This is not an official account rating, FIDE rating or guaranteed measure of stable player strength.

## Existing project work
Inspect dist/game-rating.js, dist/performance-model.js, dist/blitz-model.js, tools/PERFORMANCE.md, tools/fit-game-rating.mjs, tools/fit-performance.mjs, tools/rating-split.mjs, tools/rating-reference-validation.mjs and RESEARCH-STATUS.md.

The existing documentation notes that PGN ratings are available anchors, but the official Chess.com Game Review rating is not a public training label. Do not present a model trained against PGN rating or engine-derived move quality as validated against the official Game Review rating.

## Candidate signals
Use only available, validated, non-leaking signals:
- Move-level and aggregate accuracy/quality with the exact definition recorded.
- Severity/frequency of meaningful errors.
- Best-move and strong-alternative decision quality.
- Tactical/positional complexity proxies supported by data.
- Time class when sample size supports separate calibration.
- Player/opponent rating only when available and consistent with the prediction target.
- Number of eligible moves and evidence strength.

Do not use raw evaluation volatility as the only complexity feature. Engine search instability is not the same as human difficulty. Avoid result-derived features when predicting a rating-like target unless the target definition explicitly permits them.

## Calibration protocol
- Define the target before fitting: e.g. performance relative to PGN rating, or an official public Game Review label if one is genuinely available.
- Keep rating anchors, platform labels and app estimates in separate fields.
- Split by player identity; keep both sides of a game in compatible partitions or exclude cross-split games.
- Use train/validation for selection and a new player-disjoint holdout for final evaluation.
- Report MAE, RMSE, signed bias, interval coverage/width, and breakdowns by time class, rating band, game length and evidence count.
- Compare to meaningful baselines such as PGN rating or a constant/median predictor.
- Reused historical holdouts are not untouched; document this and obtain a new one before claiming independent validation.

## Output
Only show an estimate when support criteria are met. Include an uncertainty interval/range, confidence/support indicator and short explanation of main factors. Otherwise show unavailable/low confidence rather than fabricating precision. Never imply that a game estimate changes the player's official rating.

Do not implement before explicit Stage 4 authorization.
