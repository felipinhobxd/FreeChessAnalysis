# Project rules — Game Review

## Priority
1. Correct chess semantics and reliable engine scores.
2. Preserve or improve analysis quality.
3. Reduce total and perceived review time.
4. Keep mobile and desktop stable.
5. Remain free and privacy-preserving.

## Constraints
- Keep Stockfish 19 Lite as default. Do not remove existing Full/Economy/native options as a side effect.
- No paid APIs, paid analysis services, mandatory cloud analysis or recurring infrastructure costs.
- Preserve browser-first architecture, Vercel compatibility, mobile behavior and Supabase consent/retention/minimization rules.
- Treat free third-party services as rate-limited external dependencies.
- Do not send PGNs, player identifiers or review positions externally unless an explicit user action or existing approved consent permits it.
- Do not push, merge, deploy or commit unless separately authorized.

## Before editing
Inspect git status, branch, latest commit and uncommitted changes. Read package.json, relevant source, generation scripts, tests and latest internal research. Identify whether dist files are maintained or generated. Measure a baseline before performance changes. Explain conflicts with the current implementation rather than silently following outdated assumptions.

## Engineering rules
- Extend existing modules; avoid duplicate systems.
- Bound worker concurrency; hardwareConcurrency is only a hint.
- Treat startup, warm reuse, memory, thermal throttling, cancellation and UI responsiveness as first-class performance concerns.
- Cache only compatible completed results. Include engine/network identity, evaluation-affecting options, search limits and relevant position context.
- FEN does not encode all repetition history. Include a suitable history signature or bypass reuse where repetition can affect the result.
- Keep White and mover perspectives explicit.
- Never mix incomplete/bounded scores or incompatible depths/options as if directly comparable.
- Faster is not better if it loses tactical findings or materially changes best moves on reference positions.

## Evidence and stage boundaries
Label claims measured, inferred, hypothesized or not measured. Do not invent metrics. Keep centipawns, Lichess-style Win%, Stockfish WDL, Expected Points, game accuracy and rating estimates distinct. Do not present a project model as official CAPS2 or Chess.com.
A task prompt authorizes one stage only. Later-stage ideas may be documented as risks, not implemented early.
