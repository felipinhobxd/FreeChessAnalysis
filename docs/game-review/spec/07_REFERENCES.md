# Technical references

Use primary sources first and verify current versions/specifications during implementation. These links do not imply that every technique should be adopted.

## Project-local evidence
- tools/RESEARCH-STATUS.md
- tools/PERFORMANCE.md
- tools/CAPS2-CALIBRATION.md
- tools/ACCURACY-DATASET-500K.md
- tools/PART-1-VALIDATION-AUDIT.md
- tools/PART-2-ACCURACY-CLASSIFICATION.md
- tools/PART-2-SELECTIVE-REANALYSIS.md
- tools/PART-3-OPENING-EXPLORER.md
- tools/PART-4-SYZYGY-TABLEBASES.md
- tools/MISSED-OPPORTUNITIES-BENCHMARK.md

## Engines and NNUE
- Stockfish: https://github.com/official-stockfish/Stockfish
- Stockfish docs: https://official-stockfish.github.io/docs/
- Stockfish NNUE docs: https://official-stockfish.github.io/docs/nnue-pytorch-wiki/docs/nnue.html
- Stockfish.js: https://github.com/nmrugg/stockfish.js
- Lichess Stockfish WebAssembly: https://github.com/lichess-org/stockfish-web

## Accuracy, classification and rating
- Lichess accuracy: https://lichess.org/page/accuracy
- Lichess source: https://github.com/lichess-org/lila
- Chess.com accuracy: https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis-determined
- Chess.com move classification: https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc
- Chess.com Game Rating: https://support.chess.com/en/articles/10773754-how-is-game-rating-calculated-in-game-review
- Chess.com Published Data API: https://www.chess.com/news/view/published-data-api
- Stockfish WDL: https://github.com/official-stockfish/WDL_model
- Lichess database/license: https://database.lichess.org/

## Openings and tablebases
- Lichess openings: https://github.com/lichess-org/chess-openings
- python-chess Polyglot: https://python-chess.readthedocs.io/en/latest/polyglot.html
- python-chess Syzygy: https://python-chess.readthedocs.io/en/stable/syzygy.html
- Syzygy tablebases: https://github.com/syzygy1/tb
- Lichess tablebase API spec: https://github.com/lichess-org/api/blob/master/doc/specs/tablebase.yaml

## Browser concurrency and deployment
- MDN Web Workers: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API
- MDN SharedArrayBuffer: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer
- Emscripten pthreads: https://emscripten.org/docs/porting/pthreads.html
- COOP/COEP: https://web.dev/articles/coop-coep
- Vercel config: https://vercel.com/docs/project-configuration/vercel-json

## Statistical validation
- scikit-learn calibration: https://scikit-learn.org/stable/modules/calibration.html
- GroupKFold: https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.GroupKFold.html
- SciPy bootstrap: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.bootstrap.html
- FIDE rating regulations: https://handbook.fide.com/chapter/B022024

## Guidance
Prefer official documentation/source over blogs. Pin the upstream revision when importing constants/behavior into tests. Respect licenses and attribution. Public Chess.com descriptions do not disclose private model coefficients or training data.
