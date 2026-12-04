import { test, expect } from '@playwright/test';
import { Chess } from 'chess.js';

function createDeterministicGame(plies = 8) {
  const chess = new Chess();
  let seed = 0x19a2026;
  for (let ply = 0; ply < plies; ply++) {
    const legal = chess.moves({ verbose: true });
    if (!legal.length) break;
    const candidates = legal.filter(move => !move.san.endsWith('#'));
    const pool = candidates.length ? candidates : legal;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const selected = pool[seed % pool.length];
    chess.move({ from: selected.from, to: selected.to, promotion: selected.promotion });
  }
  return chess.pgn();
}

async function installMockEngine(page, engineThreads = 1, failAuxiliary = false) {
  await page.evaluate(async ({ engineThreads, failAuxiliary }) => {
    const { Engine } = await import('/engine.js');
    const metrics = window.__mobileReviewMetrics = {
      nextEngineId: 0,
      engineIds: [],
      searches: [],
      firstSearchStartedAt: null,
      secondWorkerReadyAt: null,
      failedPosition: null,
    };

    Engine.prototype.start = async function() {
      if (!this.__mobileReviewTestId) {
        this.__mobileReviewTestId = ++metrics.nextEngineId;
        metrics.engineIds.push(this.__mobileReviewTestId);
      }
      if (this.__mobileReviewTestId === 2) {
        await new Promise(resolve => setTimeout(resolve, 100));
        metrics.secondWorkerReadyAt = performance.now();
      }
      return {
        name: 'Lite',
        mode: 'lite',
        version: '19.0.1',
        file: 'stockfish-19-lite-single',
        hash: 24,
        threads: engineThreads,
        identity: 'Stockfish 19 test double',
        native: false,
      };
    };

    Engine.prototype.search = async function(rootFen, moves, depth, multiPV, { signal } = {}) {
      signal?.throwIfAborted();
      if (metrics.firstSearchStartedAt === null) {
        metrics.firstSearchStartedAt = performance.now();
      }
      // Uneven delays make the integration exercise the shared pull queue,
      // not just two workers receiving identical, fixed-size slices.
      const delay = moves.length % 3 === 0 ? 24 : 8;
      await new Promise(resolve => setTimeout(resolve, delay));
      signal?.throwIfAborted();
      if (failAuxiliary && this.__mobileReviewTestId === 2) {
        metrics.failedPosition = { rootFen, moveCount: moves.length };
        throw new Error('Auxiliary search failed');
      }
      metrics.searches.push({
        workerId: this.__mobileReviewTestId,
        requestedDepth: depth,
        requestedMultiPV: multiPV,
        rootFen,
        moveCount: moves.length,
      });
      return {
        best: null,
        lines: Array.from({ length: multiPV }, (_, index) => ({
          depth,
          type: 'cp',
          value: (1 - index) * 12,
          pv: [],
        })),
      };
    };
  }, { engineThreads, failAuxiliary });
}

test('mobile multithreaded Lite review keeps one engine and preserves requested depth and MultiPV', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: 8 });
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 4 });
  });

  try {
    await page.goto('/analysis');
    await page.locator('#language-select').selectOption('en');
    await page.locator('#community-consent-decline').click();
    await installMockEngine(page, 7);
    await page.locator('#language-enter').click();
    await expect(page.locator('#board .square')).toHaveCount(64);
    await page.locator('#tab-lines').click();
    await page.locator('#engine-toggle').click();
    await page.locator('#tab-import').click();

    await page.evaluate(() => {
      window.__mobileReviewMetrics.searches.length = 0;
      window.__mobileReviewMetrics.firstSearchStartedAt = null;
      window.__mobileReviewMetrics.secondWorkerReadyAt = null;
    });
    const pgn = createDeterministicGame(12);
    await page.locator('#game-input').fill(pgn);
    await page.locator('#submit').click();
    await expect(page.locator('#move-list button')).toHaveCount(12);
    await expect(page.locator('#report-status')).toContainText(
      'Review complete · depth 12',
      { timeout: 20_000 },
    );

    const metrics = await page.evaluate(() => ({
      engineIds: window.__mobileReviewMetrics.engineIds,
      searches: window.__mobileReviewMetrics.searches,
    }));
    expect(metrics.engineIds).toHaveLength(1);
    expect(new Set(metrics.searches.map(search => search.workerId)).size).toBe(1);
    expect(metrics.searches.length).toBeGreaterThan(1);
    for (const search of metrics.searches) {
      expect(search.requestedDepth).toBe(12);
      expect(search.requestedMultiPV).toBe(3);
    }

  } finally {
    await context.close();
  }
});

test('a failed auxiliary search is retried once by the primary worker', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: 8 });
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 4 });
  });
  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#community-consent-decline').click();
  await installMockEngine(page, 1, true);
  await page.locator('#language-enter').click();
  await page.locator('#tab-lines').click();
  await page.locator('#engine-toggle').click();
  await page.locator('#tab-import').click();
  await page.locator('#game-input').fill(createDeterministicGame(12));
  await page.locator('#submit').click();
  await expect(page.locator('#report-status')).toContainText('Review complete · depth 12');

  const { failedPosition, searches, engineIds } = await page.evaluate(() => window.__mobileReviewMetrics);
  expect(engineIds).toHaveLength(2);
  expect(failedPosition).not.toBeNull();
  const recovered = searches.filter(search =>
    search.rootFen === failedPosition.rootFen && search.moveCount === failedPosition.moveCount);
  expect(recovered).toHaveLength(1);
  expect(recovered[0]).toMatchObject({ workerId: 1, requestedDepth: 12, requestedMultiPV: 3 });
  expect(searches).toHaveLength(13);
});

test('mobile Lite review uses two workers without changing depth or MultiPV', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: 8 });
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 4 });
  });

  try {
    await page.goto('/analysis');
    await page.locator('#language-select').selectOption('en');
    await page.locator('#community-consent-decline').click();
    await installMockEngine(page);
    await page.locator('#language-enter').click();
    await expect(page.locator('#board .square')).toHaveCount(64);
    await page.locator('#tab-lines').click();
    await page.locator('#engine-toggle').click();
    await page.locator('#tab-import').click();

    await page.evaluate(() => {
      window.__mobileReviewMetrics.searches.length = 0;
      window.__mobileReviewMetrics.firstSearchStartedAt = null;
      window.__mobileReviewMetrics.secondWorkerReadyAt = null;
    });
    const pgn = createDeterministicGame(12);
    await page.locator('#game-input').fill(pgn);
    await page.locator('#submit').click();
    await expect(page.locator('#move-list button')).toHaveCount(12);
    // Importing a game starts its first full review automatically unless a
    // saved review exists. Do not click #review-btn, which would stop it.
    await expect(page.locator('#report-status')).toContainText(
      'Review complete · depth 12',
      { timeout: 20_000 },
    );

    const metrics = await page.evaluate(() => ({
      engineIds: window.__mobileReviewMetrics.engineIds,
      searches: window.__mobileReviewMetrics.searches,
      firstSearchStartedAt: window.__mobileReviewMetrics.firstSearchStartedAt,
      secondWorkerReadyAt: window.__mobileReviewMetrics.secondWorkerReadyAt,
    }));
    const workersUsed = new Set(metrics.searches.map(search => search.workerId));

    expect(metrics.engineIds).toHaveLength(2);
    expect(workersUsed.size).toBe(2);
    expect(metrics.searches.length).toBeGreaterThan(1);
    expect(metrics.firstSearchStartedAt).not.toBeNull();
    expect(metrics.secondWorkerReadyAt).not.toBeNull();
    expect(metrics.firstSearchStartedAt).toBeLessThan(metrics.secondWorkerReadyAt);
    for (const search of metrics.searches) {
      expect(search.requestedDepth).toBe(12);
      expect(search.requestedMultiPV).toBe(3);
    }
    await page.locator('#tab-import').click();
    await page.locator('#game-input').fill(createDeterministicGame(10));
    await page.locator('#submit').click();
    await expect(page.locator('#move-list button')).toHaveCount(10);
    await expect(page.locator('#report-status')).toContainText('Review complete · depth 12');
    const repeated = await page.evaluate(() => window.__mobileReviewMetrics);
    expect(repeated.engineIds).toEqual(metrics.engineIds);
    expect(repeated.searches).toEqual(metrics.searches);
  } finally {
    await context.close();
  }
});

test('long reviews start at full depth with three lines and no shallow preview pass', async ({ page }) => {
  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#community-consent-decline').click();
  await installMockEngine(page, 7);
  await page.locator('#language-enter').click();
  await page.locator('#tab-lines').click();
  await page.locator('#engine-toggle').click();
  await page.locator('#tab-import').click();
  await page.evaluate(() => { window.__mobileReviewMetrics.searches.length = 0; });

  await page.locator('#game-input').fill(createDeterministicGame(60));
  await page.locator('#submit').click();
  await expect(page.locator('#report-status')).toContainText('Review complete · depth 12');
  const searches = await page.evaluate(() => window.__mobileReviewMetrics.searches);
  expect(searches.length).toBeGreaterThanOrEqual(50);
  expect(searches[0]).toMatchObject({ requestedDepth: 12, requestedMultiPV: 3 });
  expect(searches.every(search => (search.requestedDepth === 12 || search.requestedDepth === 18) && search.requestedMultiPV === 3)).toBe(true);
});

test('live analysis retries shallow and bounded results before marking a position complete', async ({ page }) => {
  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#community-consent-decline').click();
  await installMockEngine(page);
  await page.evaluate(async () => {
    const { Engine } = await import('/engine.js');
    window.liveAttempts = 0;
    window.liveDepths = [];
    Engine.prototype.search = async function(fen, moves, depth, multiPV) {
      const attempt = ++window.liveAttempts;
      window.liveDepths.push(depth);
      return {
        best: 'e2e4',
        lines: Array.from({ length: multiPV }, () => ({
          depth: attempt === 1 ? depth - 1 : depth,
          type: 'cp',
          value: 24,
          pv: ['e2e4'],
          ...(attempt === 2 ? { bound: 'lowerbound' } : {}),
        })),
      };
    };
  });
  await page.locator('#language-enter').click();
  await page.locator('#line-depth').evaluate(select => {
    select.value = '20';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.locator('#tab-lines').click();
  const toggle = page.locator('#engine-toggle');
  for (const attempt of [1, 2, 3]) {
    await expect.poll(() => page.evaluate(() => window.liveAttempts)).toBe(attempt);
    await toggle.click();
    await toggle.click();
  }
  await expect(page.locator('#engine-status')).toContainText('Stockfish 19');
  expect(await page.evaluate(() => window.liveAttempts)).toBe(3);
  expect(await page.evaluate(() => window.liveDepths)).toEqual([20, 20, 20]);
});
