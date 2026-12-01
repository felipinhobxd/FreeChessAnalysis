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
  const board = new Chess(puzzle.rootFen);
  const side = board.turn();
  const move = board.move(moveFromUci(puzzle.playedUci));
  if (!move) return null;
  return {
    id: puzzle.id, theme: puzzle.theme, rating: puzzle.rating,
    rootFen: puzzle.rootFen, afterFen: board.fen(), side,
    played: puzzle.playedUci, solutionFirst: puzzle.solutionUci[0],
    forced: new Chess(puzzle.rootFen).moves().length === 1,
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
    const move = board.move(moveFromUci(puzzle.played));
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
      engineConfirmedSolution: engine.beforeBest === puzzle.solutionFirst,
      depth: Math.min(...[...beforeLines, ...afterLines].map(line => line.depth)),
      bounded: [...beforeLines, ...afterLines].some(line => Boolean(line.bound)),
      detectedKind: detected?.kind || null,
      detectedMotif: detected?.motif || null,
      detectedReason: detected?.reason || null,
      themeMatchedByDetector: themeMatch(puzzle, detected),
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
    benchmark: 'Real Lichess puzzle positions · positive examples only',
    source: artifact.source,
    license: 'CC0 1.0',
    engine: 'Stockfish 19 Lite',
    depth: 14,
    multiPV: 3,
    positions: results.length,
    byTheme,
    limitations: [
      'Puzzles are positive tactical examples, not a balanced negative set.',
      'This report does not estimate precision, false-positive rate, or population-wide recall.',
      'Lichess theme labels and Stockfish best lines are evidence, not independent human adjudication.',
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
