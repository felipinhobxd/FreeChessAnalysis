import { test, expect } from '@playwright/test';

test('re-searches an unstable move at a deeper equal MultiPV depth without changing the base review', async ({ page }) => {
  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#community-consent-decline').click();

  await page.evaluate(async () => {
    const { Engine } = await import('/engine.js');
    const metrics = window.__criticalReanalysisMetrics = [];
    const profile = {
      name: 'Lite',
      mode: 'lite',
      version: '19.0.1',
      file: 'stockfish-19-lite-single',
      hash: 24,
      threads: 1,
      identity: 'Stockfish 19 test double',
      native: false,
    };
    Engine.prototype.start = async function() { return profile; };

    const whitePv = [
      ['e2e4', 'e7e5', 'g1f3'],
      ['d2d4', 'd7d5', 'c2c4'],
      ['c2c4', 'e7e5', 'g1f3'],
    ];
    const blackPv = [
      ['e7e5', 'g1f3', 'b8c6'],
      ['d7d5', 'c2c4', 'e7e6'],
      ['c7c5', 'g1f3', 'd7d6'],
    ];
    const whiteBestByDepth = [
      [8, 'd2d4'],
      [10, 'c2c4'],
      [12, 'd2d4'],
      [14, 'e2e4'],
      [15, 'c2c4'],
      [16, 'd2d4'],
      [17, 'c2c4'],
      [18, 'e2e4'],
    ];
    const makeLines = (depth, side, bestMove) => {
      const variations = side === 'w' ? whitePv : blackPv;
      const ordered = [bestMove, ...variations.map(pv => pv[0]).filter(move => move !== bestMove)];
      return ordered.slice(0, 3).map((move, index) => {
        const pv = variations.find(line => line[0] === move);
        return {
          depth,
          type: 'cp',
          value: (side === 'w' ? 30 : -30) - index * 8,
          pv: pv || variations[0],
        };
      });
    };

    Engine.prototype.search = async function(rootFen, moves, depth, multiPV, { signal, update } = {}) {
      signal?.throwIfAborted();
      const side = rootFen.split(' ')[1];
      const requested = side === 'w'
        ? whiteBestByDepth.filter(([level]) => level <= depth)
        : [[8, 'e7e5'], [10, 'e7e5'], [12, 'e7e5'], [14, 'e7e5'],
          [15, 'e7e5'], [16, 'e7e5'], [17, 'e7e5'], [18, 'e7e5']]
          .filter(([level]) => level <= depth);
      for (const [level, bestMove] of requested) {
        update?.(makeLines(level, side, bestMove).slice(0, multiPV));
      }
      await Promise.resolve();
      signal?.throwIfAborted();
      const bestMove = side === 'w' ? 'e2e4' : 'e7e5';
      const lines = makeLines(depth, side, bestMove).slice(0, multiPV);
      metrics.push({
        requestedDepth: depth,
        multiPV,
        side,
        rootFen,
        moves: [...moves],
        resultDepth: Math.min(...lines.map(line => line.depth)),
        resultLines: lines.length,
      });
      return { best: bestMove, lines };
    };
  });

  await page.locator('#language-enter').click();
  await expect(page.locator('#board .square')).toHaveCount(64);
  await page.locator('#tab-lines').click();
  await page.locator('#engine-toggle').click();
  await page.locator('#tab-import').click();

  const pgn = [
    '[Event "Selective deep reanalysis test"]',
    '[White "White"]',
    '[Black "Black"]',
    '[Result "*"]',
    '',
    '1. e4 *',
  ].join('\n');
  await page.locator('#game-input').fill(pgn);
  await page.locator('#submit').click();

  await expect(page.locator('#report-status')).toContainText('Review complete · depth 14', {
    timeout: 20_000,
  });
  const metrics = await page.evaluate(() => window.__criticalReanalysisMetrics);
  const baseSearches = metrics.filter(item => item.requestedDepth === 14);
  const deepSearches = metrics.filter(item => item.requestedDepth === 18);

  expect(baseSearches).toHaveLength(2);
  expect(deepSearches).toHaveLength(2);
  expect(metrics.every(item => item.multiPV === 3)).toBe(true);
  expect(metrics.every(item => item.resultDepth === item.requestedDepth)).toBe(true);
  expect(new Set(deepSearches.map(item => item.side))).toEqual(new Set(['w', 'b']));
  await expect(page.locator('#report-status')).toContainText('1 move reanalyzed through depth 18');
});
