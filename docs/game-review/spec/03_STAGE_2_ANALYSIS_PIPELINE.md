# Stage 2 — Analysis pipeline

## Goal
Improve opening recognition, tablebase assistance and selective deeper analysis by extending current components.

## Opening book
The repository already has local Lichess opening data, a build script, generated opening index and opening-theory path logic. Keep separate:
- Opening identification (ECO/name).
- Theory membership (whether the played line remains in the catalogue).
- Opening Explorer statistics.
- Objective move quality from the engine.

A book move is not automatically best and must not receive 100% accuracy. Preserve engine-quality contribution and game aggregation. Verify transpositions, legal replay, catalogue license, bundle size and deterministic generation. Do not build a second catalogue without a demonstrated gap.

## Syzygy
dist/syzygy-tablebase.js currently implements user-initiated lookups against the public Lichess tablebase API with eligibility, caching, cooldown and tests. It is not a local tablebase and is not automatically queried for every review position.

Preserve user-action/privacy semantics by default. Respect up-to-seven-piece coverage subject to eligibility, no castling rights or en-passant target, WDL categories and 50-move nuances (cursed-win/blessed-loss and uncertainty categories), DTZ fields when supplied, HTTP 429 cooldown and offline fallback. Not every seven-piece position is necessarily covered. Do not bundle/download large tablebases without measuring size, bandwidth, memory, license and mobile impact. No paid service.

## Selective reanalysis
Existing critical reanalysis is documented in tools/PART-2-SELECTIVE-REANALYSIS.md. Audit triggers and merging behavior before changes.
- Preserve first-pass results as baseline.
- Store deeper results separately with depth/options/provenance.
- Compare before/after at compatible depth/configuration.
- Reject bounded/incomplete scores as exact evidence.
- A failed deeper search must not erase valid base results.
- Use MultiPV only when justified; cap positions and extra search budget.
- Trigger on instability, tactical significance or classification uncertainty, not a single arbitrary cp threshold.

## Validation
Test legal PGN replay, transpositions, leaving theory, book identification, Syzygy eligibility and 50-move categories, 429 cooldown, caching, failure fallback, score compatibility and cancellation. Do not implement before explicit Stage 2 authorization.
