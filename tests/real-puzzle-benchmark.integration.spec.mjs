import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { Chess } from 'chess.js';
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { missedOpportunity } from '../dist/review-evidence.js';
import { normalizeScoreBound } from '../dist/engine-score.js';

test.skip(process.env.REAL_PUZZLE_BENCHMARK !== '1', 'Run from the real tactical benchmark workflow.');
test.describe.configure({ retries: 0 });

const ARTIFACT = 'artifacts/lichess-real-puzzles.json';
const REPORT = 'artifacts/real-tactical-benchmark.json';

function moveFromUci(command) {
  return {
    from: command.slice(0, 2), to: command.slice(2, 4),
    ...(command.length === 5 ? { promotion: command[4] } : {}),
  };
}

function preparePuzzle(puzzle) {
  const board = new Chess(puzzle.solverFen);
  const side = board.turn();
  const solutionFirst = puzzle.solutionUci[0];
  const alternatives = board.moves({ verbose: true })
    .filter(move => move.from + move.to + (move.promotion || '') !== solutionFirst && !move.san.endsWith('#'));
  if (!alternatives.length) return null;
  const seed = [...puzzle.id].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7);
  const selected = alternatives[seed % alternatives.length];
  const move = board.move({ from: selected.from, to: selected.to, ...(selected.promotion ? { promotion: selected.promotion } : {}) });
  if (!move) return null;
  return {
    id: puzzle.id, theme: puzzle.theme, rating: puzzle.rating,
    rootFen: puzzle.solverFen, afterFen: board.fen(), side,
    played: puzzle.playedUci, syntheticMistake: selected.from + selected.to + (selected.promotion || ''),
    solutionFirst,
    forced: new Chess(puzzle.solverFen).moves().length === 1,
  };
}

function whitePerspective(lines, side) {
  const sign = side === 'w' ? 1 : -1;
  return lines.map(line => ({
    ...line,
    white: sign * (line.type === 'mate' ? Math.sign(line.value) * 10000 : line.value),
    ...(line.bound ? { bound: normalizeScoreBound(line.bound, sign) } : {}),
  }));
}

function themeMatch(puzzle, detected) {
  if (!detected) return false;
  switch (puzzle.theme) {
    case 'mate': return detected.kind === 'mate' || detected.kind === 'faster-mate';
    case 'hanging-piece': return detected.kind === 'piece' || detected.motif === 'trapped-piece';
    default: return detected.motif === puzzle.theme;
  }
}

test('real Lichess positions are re-evaluated by Stockfish 19 Lite at depth 14', async ({ page }) => {
  test.setTimeout(2_700_000);
  const artifact = JSON.parse(await readFile(ARTIFACT, 'utf8'));
  const puzzles = artifact.puzzles.map(preparePuzzle).filter(Boolean);
  expect(puzzles.length).toBeGreaterThan(0);

  await page.route(/^https:\/\/unpkg\.com\/stockfish@19\.0\.1\/bin\/stockfish-19-lite-single\.(?:js|wasm)$/, async route => {
    const filename = new URL(route.request().url()).pathname.split('/').at(-1);
    await route.fulfill({
      path: fileURLToPath(new URL('../node_modules/stockfish/bin/' + filename, import.meta.url)),
      headers: { 'access-control-allow-origin': '*' },
    });
  });
  await page.goto('/analysis');
  const engineOutput = await page.evaluate(async positions => {
    const { Engine } = await import('/engine.js');
    const engine = new Engine('lite');
    try {
      const profile = await engine.start();
      const result = [];
      for (const position of positions) {
        const before = await engine.search(position.rootFen, [], 14, 3);
        const after = await engine.search(position.afterFen, [], 14, 3);
        result.push({
          id: position.id,
          profile: { version: profile.version, mode: profile.mode, threads: profile.threads, hash: profile.hash },
          beforeBest: before.best,
          afterBest: after.best,
          beforeLines: before.lines,
          afterLines: after.lines,
          beforeTurn: position.side,
          afterTurn: position.side === 'w' ? 'b' : 'w',
        });
      }
      return result;
    } finally {
      engine.dispose();
    }
  }, puzzles);

  const results = [];
  for (let index = 0; index < puzzles.length; index++) {
    const puzzle = puzzles[index];
    const engine = engineOutput[index];
    const beforeLines = whitePerspective(engine.beforeLines, engine.beforeTurn);
    const afterLines = whitePerspective(engine.afterLines, engine.afterTurn);
    const board = new Chess(puzzle.rootFen);
    const move = board.move(moveFromUci(puzzle.syntheticMistake));
    const node = {
      move,
      parent: { fen: puzzle.rootFen },
      fen: move.after,
      forced: puzzle.forced,
      coach: {
        before: beforeLines[0],
        after: afterLines[0],
        best: engine.beforeBest,
        choices: beforeLines,
      },
    };
    const detected = missedOpportunity(Chess, node.parent, node);
    results.push({
      id: puzzle.id,
      theme: puzzle.theme,
      rating: puzzle.rating,
      solutionFirst: puzzle.solutionFirst,
      engineBest: engine.beforeBest,
      syntheticMistake: puzzle.syntheticMistake,
      engineConfirmedSolution: engine.beforeBest === puzzle.solutionFirst,
      depth: Math.min(...[...beforeLines, ...afterLines].map(line => line.depth)),
      bounded: [...beforeLines, ...afterLines].some(line => Boolean(line.bound)),
      detectedKind: detected?.kind || null,
      detectedMotif: detected?.motif || null,
      detectedReason: detected?.reason || null,
      themeMatchedByDetector: engine.beforeBest === puzzle.solutionFirst && themeMatch(puzzle, detected),
    });
  }

  const byTheme = {};
  for (const item of results) {
    const row = byTheme[item.theme] ||= { sampled: 0, engineConfirmed: 0, detectorSignals: 0, themeMatches: 0, bounded: 0 };
    row.sampled++;
    if (item.engineConfirmedSolution) row.engineConfirmed++;
    if (item.detectedKind) row.detectorSignals++;
    if (item.themeMatchedByDetector) row.themeMatches++;
    if (item.bounded) row.bounded++;
  }
  const report = {
    benchmark: 'Real Lichess puzzle positions · synthetic blunders in verified puzzle positions',
    source: artifact.source,
    license: 'CC0 1.0',
    engine: 'Stockfish 19 Lite',
    depth: 14,
    multiPV: 3,
    positions: results.length,
    byTheme,
    limitations: [
      'Each sampled puzzle is a positive tactical position. A legal non-solution move is played locally to simulate a missed opportunity.',
      'This report does not estimate precision, false-positive rate, or population-wide recall.',
      'A detector theme match is counted only when Stockfish 19 Lite chooses the published puzzle solution as its top move.',
      'Any detector changes require separate negative positions and human-reviewed labels.',
    ],
    results,
  };
  await mkdir('artifacts', { recursive: true });
  await writeFile(REPORT, JSON.stringify(report, null, 2));
  expect(results.every(item => item.depth === 14)).toBe(true);
  expect(results.some(item => item.engineBest)).toBe(true);
  console.log(JSON.stringify({ positions: results.length, byTheme, report: REPORT }, null, 2));
});
