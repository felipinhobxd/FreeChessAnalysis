import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveWorkerCount, runWorkerPool } from '../tools/calibration-workers.mjs';

test('automatic worker count leaves one CPU available and respects job count', () => {
  assert.equal(resolveWorkerCount('auto', 2000, 6), 5);
  assert.equal(resolveWorkerCount(undefined, 2000, 1), 1);
  assert.equal(resolveWorkerCount('auto', 2, 6), 2);
  assert.equal(resolveWorkerCount('6', 2000, 6), 6);
});

test('worker count accepts explicit limits and rejects invalid values', () => {
  assert.equal(resolveWorkerCount(4, 2000, 6), 4);
  assert.equal(resolveWorkerCount(10, 2000, 6), 6);
  assert.equal(resolveWorkerCount(3, 0, 6), 0);
  assert.throws(() => resolveWorkerCount(0, 10, 6), /positive integer/);
  assert.throws(() => resolveWorkerCount('fast', 10, 6), /positive integer/);
});

test('worker pool dynamically processes each item once and closes every worker', async () => {
  const items = Array.from({ length: 18 }, (_, index) => index);
  const seen = [];
  let active = 0;
  let maximumActive = 0;
  let closed = 0;

  await runWorkerPool({
    items,
    concurrency: 4,
    createWorker: async id => ({ id, close: async () => { closed++; } }),
    processItem: async (worker, item) => {
      active++;
      maximumActive = Math.max(maximumActive, active);
      await new Promise(resolve => setTimeout(resolve, item % 3));
      seen.push(item);
      active--;
      return { item, worker: worker.id };
    },
  });

  assert.equal(seen.length, items.length);
  assert.deepEqual([...seen].sort((a, b) => a - b), items);
  assert.equal(maximumActive, 4);
  assert.equal(closed, 4);
});

test('fatal worker error stops new assignments and closes all started workers', async () => {
  const processed = [];
  let closed = 0;
  await assert.rejects(runWorkerPool({
    items: Array.from({ length: 30 }, (_, index) => index),
    concurrency: 2,
    createWorker: async id => ({ id, close: async () => { closed++; } }),
    processItem: async (worker, item) => {
      processed.push(item);
      if (item === 1) throw new Error('engine crashed');
      await new Promise(resolve => setTimeout(resolve, 5));
    },
  }), /engine crashed/);

  assert.ok(processed.length < 30);
  assert.ok(processed.includes(1));
  assert.equal(closed, 2);
});
