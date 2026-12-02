import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isMobileReviewDevice,
  liteReviewWorkerCount,
} from '../dist/mobile-review.js';

const environment = (options = {}) => {
  const {
    userAgent = 'Desktop browser',
    width = 390,
    touch = 0,
    coarse = false,
    cores = 8,
  } = options;
  const memory = Object.hasOwn(options, 'memory') ? options.memory : 4;
  const navigator = {
    userAgent,
    maxTouchPoints: touch,
    hardwareConcurrency: cores,
  };
  if (memory !== undefined) navigator.deviceMemory = memory;

  return {
    navigator,
    innerWidth: width,
    matchMedia: query => ({ matches: query === '(pointer: coarse)' && coarse }),
  };
};

test('mobile detection recognizes Android, iPhone, iPad and narrow touch browsers', () => {
  assert.equal(isMobileReviewDevice(environment({ userAgent: 'Mozilla/5.0 (Linux; Android 15)' })), true);
  assert.equal(isMobileReviewDevice(environment({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)' })), true);
  assert.equal(isMobileReviewDevice(environment({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0)', width: 1024 })), true);
  assert.equal(isMobileReviewDevice(environment({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', width: 1024, touch: 5 })), true);
  assert.equal(isMobileReviewDevice(environment({ width: 800, touch: 5 })), true);
  assert.equal(isMobileReviewDevice(environment({ width: 390, coarse: true })), true);
});

test('desktop fallback allows a second worker when there is headroom', () => {
  assert.equal(isMobileReviewDevice(environment({ width: 1280 })), false);
  assert.equal(liteReviewWorkerCount(environment({ width: 1280, cores: 16, memory: 16 })), 2);
  assert.equal(liteReviewWorkerCount(environment({ width: 1280, cores: 4 })), 1);
  assert.equal(liteReviewWorkerCount(environment({ width: 1280, cores: 16, memory: 2 })), 1);
});

test('two Lite workers are enabled only when mobile CPU and memory headroom are sufficient', () => {
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 8, memory: 4 })), 2);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 12, memory: 8 })), 2);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 6, memory: 4 })), 2);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 8, memory: 2 })), 1);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 5, memory: 8 })), 1);
});

test('missing deviceMemory does not unnecessarily disable capable mobile browsers', () => {
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 8, memory: undefined })), 2);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'iPhone', cores: 6, memory: undefined })), 2);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'iPad', cores: 8, memory: undefined })), 2);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 6, memory: undefined })), 1);
});

test('a known low-memory estimate remains a hard stop even on fast phones', () => {
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'iPhone', cores: 8, memory: 2 })), 1);
  assert.equal(liteReviewWorkerCount(environment({ userAgent: 'Android', cores: 12, memory: 3 })), 1);
});

test('the full review keeps the requested depth and MultiPV 3 on every worker', async () => {
  const { readFile } = await import('node:fs/promises');
  const app = await readFile(new URL('../dist/app.js', import.meta.url), 'utf8');
  assert.match(app, /profile\.threads === 1 && !profile\.native && liteReviewWorkerCount\(\)/);
  assert.match(app, /worker\.search\([\s\S]{0,220}depth,\s*3,/);
  assert.match(app, /node\.reviewData = \{ depth, cache, multiPV:\s*3, result, searchHistory \}/);
  assert.match(app, /studyAnalysis = \{\s*version: cacheVersion,\s*scoreBoundsVersion,\s*depth,/);
  assert.match(app, /deepReanalysis: \{ depth: deepDepth, moves: deepRecords \}/);
  assert.match(app, /Revisão concluída · profundidade/);
  assert.doesNotMatch(app, /mobileReviewScanDepth|shouldRefineMobileReview|activeScanDepth/);
});
