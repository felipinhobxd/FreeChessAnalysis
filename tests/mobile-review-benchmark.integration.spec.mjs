import { mkdir, writeFile } from 'node:fs/promises';
import { Chess } from 'chess.js';
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

// The real-engine A/B run is intentionally manual. Normal CI uses a fast mocked
// integration test to verify worker orchestration and quality settings.
test.skip(process.env.CI_PERF_BENCHMARK !== '1', 'Run from the manual Mobile review performance benchmark workflow.');
test.describe.configure({ retries: 0 });

// Historical move scores. Opening excerpts keep full-depth repetitions practical.
const historicalScores = {
  opera: '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6',
  immortal: '1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6',
  evergreen: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4',
  reti: '1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nf6 5. Qd3 e5 6. dxe5 Qa5+ 7. Bd2 Qxe5 8. O-O-O Nxe4 9. Qd8+ Kxd8 10. Bg5+ Kc7 11. Bd8#',
};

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
  return {
    pgn: chess.pgn(),
    plies: chess.history().length,
  };
}

async function serveBundledLite(page) {
  await page.route(/^https:\/\/unpkg\.com\/stockfish@19\.0\.1\/bin\/stockfish-19-lite-single\.(?:js|wasm)$/, async route => {
    const filename = new URL(route.request().url()).pathname.split('/').at(-1);
    await route.fulfill({
      path: fileURLToPath(new URL('../node_modules/stockfish/bin/' + filename, import.meta.url)),
      headers: { 'access-control-allow-origin': '*' },
    });
  });
}

async function unlockApp(page) {
  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#community-consent-decline').click();
  await page.locator('#language-enter').click();
  await expect(page.locator('#board .square')).toHaveCount(64);
  await page.locator('#tab-lines').click();
  await page.locator('#engine-toggle').click();
  await page.locator('#tab-import').click();
}

const REPORT = 'artifacts/mobile-review-benchmark.json';
const ENVIRONMENT = {
  browser: 'Chromium via Playwright',
  viewport: '390x844',
  touch: true,
  cpuThrottle: '4x',
  engine: 'Stockfish 19 Lite single-thread WASM',
  depth: Number(process.env.REVIEW_BENCHMARK_DEPTH ?? 12),
  multiPV: 3,
};

async function measureFullReview(browser, fixture, logicalProcessors) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript(cores => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, value: cores });
    Object.defineProperty(navigator, 'deviceMemory', { configurable: true, value: 4 });
    // Model mobile Safari-like WebAssembly behavior: no cross-origin isolation
    // and no SharedArrayBuffer, so the Lite build itself stays single-threaded.
    Object.defineProperty(window, 'crossOriginIsolated', { configurable: true, value: false });
    Object.defineProperty(window, 'SharedArrayBuffer', { configurable: true, value: undefined });
  }, logicalProcessors);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await serveBundledLite(page);

  try {
    await unlockApp(page);
    await page.locator('#review-depth').evaluate((select, depth) => {
      select.value = String(depth);
      if (!select.value) throw new Error('Unsupported benchmark depth');
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }, ENVIRONMENT.depth);
    await page.evaluate(async () => {
      const { Engine } = await import('/engine.js');
      const original = Engine.prototype.search;
      const start = Engine.prototype.start;
      const exchange = Engine.prototype.exchange;
      const engineIds = new WeakMap();
      const searchStats = new WeakMap();
      let nextEngineId = 0;
      const measurements = window.__mobileReviewMeasurements = {
        searches: [], startups: [], firstClassifiedAt: null, baseFinishedAt: null,
      };
      const moveList = document.querySelector('#move-list');
      const observer = new MutationObserver(() => {
        if (!moveList.querySelector('.move-classification')) return;
        measurements.firstClassifiedAt = performance.now();
        observer.disconnect();
      });
      observer.observe(moveList, { childList: true, subtree: true });
      Engine.prototype.start = async function(...args) {
        if (engineIds.has(this)) return start.apply(this, args);
        const workerId = ++nextEngineId;
        engineIds.set(this, workerId);
        const startedAt = performance.now();
        const profile = await start.apply(this, args);
        measurements.startups.push({
          workerId, readyMs: Math.round(performance.now() - startedAt),
          file: profile.file, threads: profile.threads, hashMiB: profile.hash,
        });
        return profile;
      };
      Engine.prototype.exchange = function(commands, parse, timeout) {
        if (!commands.some(command => command.startsWith('go depth '))) {
          return exchange.call(this, commands, parse, timeout);
        }
        searchStats.delete(this);
        return exchange.call(this, commands, line => {
          if (line.startsWith('info depth ') && line.includes(' multipv 1 ')) {
            const stats = Object.fromEntries(
              [...line.matchAll(/\b(nodes|nps|hashfull|time) (\d+)/g)]
                .map(([, key, value]) => [key, Number(value)]),
            );
            if (stats.nodes !== undefined) searchStats.set(this, stats);
          }
          return parse(line);
        }, timeout);
      };
      Engine.prototype.search = function(rootFen, moves, depth, lines, options) {
        const workerId = engineIds.get(this);
        const startedAt = performance.now();
        if (depth === 18) measurements.baseFinishedAt ??= startedAt;
        return original.call(this, rootFen, moves, depth, lines, options).then(result => {
          const finishedAt = performance.now();
          measurements.searches.push({
            workerId,
            rootFen,
            moves,
            requestedDepth: depth,
            requestedMultiPV: lines,
            resultDepth: Math.min(...result.lines.map(line => Number(line.depth) || 0)),
            resultLineCount: result.lines.length,
            firstLine: result.lines[0],
            lines: result.lines,
            best: result.best,
            uci: searchStats.get(this) ?? null,
            finishedAt,
            searchMs: Math.round(finishedAt - startedAt),
          });
          return result;
        });
      };
    });
    const reviewStartedAt = await page.evaluate(() => performance.now());
    await page.locator('#game-input').fill(fixture.pgn);
    await page.locator('#submit').click();
    await expect(page.locator('#move-list button')).toHaveCount(fixture.plies);
    // Import automatically starts the full review; measuring from submit
    // includes parsing, saved-review lookup, engine startup and all searches.
    await expect(page.locator('#report-status')).toContainText('Review complete · depth ' + ENVIRONMENT.depth, {
      timeout: 600_000,
    });

    const metrics = await page.evaluate(start => {
      const results = window.__mobileReviewMeasurements;
      const exact = results.searches.find(search => search.resultDepth === search.requestedDepth &&
        search.firstLine && !search.firstLine.bound);
      const elapsed = time => time == null ? null : Math.round(time - start);
      return {
        elapsedMs: elapsed(performance.now()),
        firstExactMs: elapsed(exact?.finishedAt),
        firstClassifiedMs: elapsed(results.firstClassifiedAt),
        baseThroughFirstDeepDispatchMs: elapsed(results.baseFinishedAt),
        searches: results.searches,
        startups: results.startups,
        completionStatus: document.querySelector('#report-status').innerText.trim(),
      };
    }, reviewStartedAt);

    expect(metrics.searches.length).toBeGreaterThan(0);
    const baseSearches = metrics.searches.filter(search => search.requestedDepth === ENVIRONMENT.depth);
    const deeperSearches = metrics.searches.filter(search => search.requestedDepth === 18);
    expect(baseSearches.length).toBeGreaterThan(0);
    for (const search of [...baseSearches, ...deeperSearches]) {
      expect(search.requestedMultiPV).toBe(3);
      expect(search.resultDepth).toBe(search.requestedDepth);
      expect(search.resultLineCount).toBeGreaterThanOrEqual(1);
    }
    expect(metrics.searches.every(search =>
      search.requestedDepth === ENVIRONMENT.depth || search.requestedDepth === 18
    )).toBe(true);

    return {
      logicalProcessors,
      requestedDepth: ENVIRONMENT.depth,
      multiPV: 3,
      positions: fixture.plies + 1,
      elapsedMs: metrics.elapsedMs,
      firstExactMs: metrics.firstExactMs,
      firstClassifiedMs: metrics.firstClassifiedMs,
      baseThroughFirstDeepDispatchMs: metrics.baseThroughFirstDeepDispatchMs,
      startups: metrics.startups,
      searches: metrics.searches,
      seconds: Number((metrics.elapsedMs / 1000).toFixed(2)),
      enginesUsed: new Set(metrics.searches.map(search => search.workerId)).size,
      completedSearches: metrics.searches.length,
      baseSearches: baseSearches.length,
      criticalDeepSearches: deeperSearches.length,
      completionStatus: metrics.completionStatus,
    };
  } finally {
    await context.close();
  }
}

function median(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function p95(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
}

function compareBaseSearches(single, dual, depth) {
  const positionKey = search => JSON.stringify([search.rootFen, search.moves]);
  const reference = new Map(single.searches
    .filter(search => search.requestedDepth === depth)
    .map(search => [positionKey(search), search]));
  const cpDifferences = [];
  const referenceMoveGaps = [];
  const comparison = { paired: 0, sameBestMove: 0, matePairs: 0, sameMateDistance: 0, mateInOne: 0, sameMateInOne: 0 };
  for (const search of dual.searches.filter(search => search.requestedDepth === depth)) {
    const baseline = reference.get(positionKey(search));
    const before = baseline?.firstLine;
    const after = search.firstLine;
    if (!before || !after || before.bound || after.bound) continue;
    comparison.paired++;
    comparison.sameBestMove += Number(baseline.best === search.best);
    if (before.type === 'mate' || after.type === 'mate') {
      comparison.matePairs++;
      comparison.sameMateDistance += Number(before.type === after.type && before.value === after.value);
      if (before.type === 'mate' && before.value === 1) {
        comparison.mateInOne++;
        comparison.sameMateInOne += Number(after.type === 'mate' && after.value === 1);
      }
      continue;
    }
    cpDifferences.push(Math.abs(before.value - after.value));
    if (baseline.best !== search.best) {
      const alternative = baseline.lines.find(line => !line.bound && line.type === 'cp' && line.pv[0] === search.best);
      if (alternative) referenceMoveGaps.push(Math.max(0, before.value - alternative.value));
    }
  }
  const summarize = values => ({
    count: values.length,
    median: values.length ? median(values) : null,
    p95: values.length ? p95(values) : null,
    max: values.length ? Math.max(...values) : null,
  });
  return { ...comparison, absoluteCpDifference: summarize(cpDifferences), referenceAlternativeCpGap: summarize(referenceMoveGaps) };
}

test('benchmark full-depth mobile review with one versus two Lite workers', async ({ browser }) => {
  const rounds = Number(process.env.REVIEW_BENCHMARK_ROUNDS ?? 3);
  if (!Number.isSafeInteger(rounds) || rounds < 1) throw new Error('REVIEW_BENCHMARK_ROUNDS must be a positive integer');
  test.setTimeout(450_000 * rounds);
  const game = process.env.REVIEW_BENCHMARK_GAME ?? 'synthetic';
  let fixture = createDeterministicGame(40);
  if (game !== 'synthetic') {
    if (!Object.hasOwn(historicalScores, game)) throw new Error('Unknown REVIEW_BENCHMARK_GAME: ' + game);
    const chess = new Chess();
    chess.loadPgn(historicalScores[game]);
    fixture = { pgn: chess.pgn(), plies: chess.history().length };
  }
  const singleSamples = [];
  const dualSamples = [];
  const qualityComparisons = [];

  // Alternate which configuration runs first in each matched round.
  for (let round = 0; round < rounds; round++) {
    const order = round % 2 ? [8, 4] : [4, 8];
    const results = new Map();
    for (const cores of order) results.set(cores, await measureFullReview(browser, fixture, cores));
    const single = results.get(4);
    const dual = results.get(8);
    expect(single.enginesUsed).toBe(1);
    expect(dual.enginesUsed).toBe(2);
    expect(dual.baseSearches).toBe(single.baseSearches);
    qualityComparisons.push(compareBaseSearches(single, dual, ENVIRONMENT.depth));
    singleSamples.push(single);
    dualSamples.push(dual);
  }

  const singleMedianMs = median(singleSamples.map(sample => sample.elapsedMs));
  const dualMedianMs = median(dualSamples.map(sample => sample.elapsedMs));
  const report = {
    generatedAt: new Date().toISOString(),
    environment: { ...ENVIRONMENT, fixture: game, fixturePlies: fixture.plies, matchedRounds: rounds },
    singleWorker: {
      medianElapsedMs: singleMedianMs,
      p95ElapsedMs: p95(singleSamples.map(sample => sample.elapsedMs)),
      medianSeconds: Number((singleMedianMs / 1000).toFixed(2)),
      enginesUsed: 1,
      completedSearches: singleSamples[0].completedSearches,
      samples: singleSamples,
    },
    dualWorker: {
      medianElapsedMs: dualMedianMs,
      p95ElapsedMs: p95(dualSamples.map(sample => sample.elapsedMs)),
      medianSeconds: Number((dualMedianMs / 1000).toFixed(2)),
      enginesUsed: 2,
      completedSearches: dualSamples[0].completedSearches,
      samples: dualSamples,
    },
    speedup: Number((singleMedianMs / dualMedianMs).toFixed(2)),
    qualityComparisons,
    timeSavedPercent: Number((100 * (1 - dualMedianMs / singleMedianMs)).toFixed(1)),
  };
  await mkdir('artifacts', { recursive: true });
  await writeFile(REPORT, JSON.stringify(report, null, 2));
  console.log('MOBILE_FULL_DEPTH_REVIEW_BENCHMARK ' + JSON.stringify(report, (key, value) =>
    key === 'searches' ? undefined : value));
});
