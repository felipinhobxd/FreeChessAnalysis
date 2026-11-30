import { availableParallelism } from 'node:os';

export function resolveWorkerCount(requested, totalJobs, availableCpus = availableParallelism()) {
  const cpuCount = Math.max(1, Math.floor(Number(availableCpus) || 1));
  const jobCount = Math.max(0, Math.floor(Number(totalJobs) || 0));
  if (!jobCount) return 0;
  const automatic = Math.max(1, cpuCount - 1);
  const requestedCount = requested === undefined || requested === null ||
    String(requested).trim().toLowerCase() === 'auto'
    ? automatic
    : Number(requested);
  if (!Number.isSafeInteger(requestedCount) || requestedCount < 1) {
    throw new RangeError('Worker count must be "auto" or a positive integer.');
  }
  return Math.min(requestedCount, cpuCount, jobCount);
}

/**
 * A bounded, dynamically scheduled worker pool. Each worker owns one resource
 * (for this pipeline, one Stockfish child process) and processes one game at a
 * time. A fatal worker error stops new assignments; in-flight games are allowed
 * to finish and persist before all workers are closed.
 */
export async function runWorkerPool({ items, concurrency, createWorker, processItem, onResult }) {
  if (!Array.isArray(items)) throw new TypeError('Worker pool items must be an array.');
  if (!Number.isSafeInteger(concurrency) || concurrency < 1) {
    throw new RangeError('Worker pool concurrency must be a positive integer.');
  }
  if (typeof createWorker !== 'function' || typeof processItem !== 'function') {
    throw new TypeError('Worker pool requires createWorker and processItem callbacks.');
  }
  if (!items.length) return;
  let nextIndex = 0;
  let stopRequested = false;
  const workerCount = Math.min(concurrency, items.length);
  const runners = Array.from({ length: workerCount }, async (_, workerIndex) => {
    let worker;
    try {
      worker = await createWorker(workerIndex);
      while (!stopRequested) {
        const index = nextIndex++;
        if (index >= items.length) return;
        const result = await processItem(worker, items[index], index, workerIndex);
        if (onResult) await onResult(result, items[index], index, workerIndex);
      }
    } catch (error) {
      stopRequested = true;
      throw error;
    } finally {
      try { await worker?.close?.(); } catch {}
    }
  });
  const settled = await Promise.allSettled(runners);
  const failure = settled.find(result => result.status === 'rejected');
  if (failure) throw failure.reason;
}
