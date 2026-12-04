import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Engine, analysisLimits, threadCountFor, hashSizeForDeviceMemory, wasmThreadsFor } from '../dist/engine.js';
import { STOCKFISH_INTEGRITY } from '../dist/engine-integrity.js';

test('Full profile reserves one logical processor and scales up to sixteen threads', () => {
  assert.equal(threadCountFor(1), 1);
  assert.equal(threadCountFor(2), 1);
  assert.equal(threadCountFor(4), 3);
  assert.equal(threadCountFor(8), 7);
  assert.equal(threadCountFor(12), 11);
  assert.equal(threadCountFor(16), 15);
  assert.equal(threadCountFor(24), 23);
  assert.equal(threadCountFor(32), 31);
  assert.equal(threadCountFor(64), 32);
  assert.equal(threadCountFor(undefined), 1);
});

test('Full Hash scales with reported device memory and is capped at 512 MB', () => {
  assert.equal(hashSizeForDeviceMemory(undefined), 64);
  assert.equal(hashSizeForDeviceMemory(1), 64);
  assert.equal(hashSizeForDeviceMemory(2), 128);
  assert.equal(hashSizeForDeviceMemory(4), 256);
  assert.equal(hashSizeForDeviceMemory(8), 512);
  assert.equal(hashSizeForDeviceMemory(32), 512);
});

test('threaded WASM is selected only when cross-origin isolation and SharedArrayBuffer exist', () => {
  assert.equal(wasmThreadsFor(15, true, true), 15);
  assert.equal(wasmThreadsFor(11, true, true), 11);
  assert.equal(wasmThreadsFor(11, false, true), 1);
  assert.equal(wasmThreadsFor(11, true, false), 1);
  assert.equal(wasmThreadsFor(0, true, true), 1);
});

function installBrowserMocks({ fetch, Worker, verifiedEngine = false, verifiedFile = 'stockfish-19-lite-single.js' }) {
  const originals = {
    fetch: globalThis.fetch,
    Worker: globalThis.Worker,
    crypto: Object.getOwnPropertyDescriptor(globalThis, 'crypto'),
    createObjectURL: URL.createObjectURL,
    revokeObjectURL: URL.revokeObjectURL,
  };
  globalThis.fetch = fetch;
  globalThis.Worker = Worker;
  if (verifiedEngine) {
    const digest = Uint8Array.from(STOCKFISH_INTEGRITY[verifiedFile].match(/../g), byte => parseInt(byte, 16));
    Object.defineProperty(globalThis, 'crypto', {
      configurable: true,
      value: { subtle: { digest: async () => digest.buffer } },
    });
  }
  URL.createObjectURL = () => 'blob:stockfish-test';
  URL.revokeObjectURL = () => {};
  return () => {
    globalThis.fetch = originals.fetch;
    globalThis.Worker = originals.Worker;
    if (originals.crypto) Object.defineProperty(globalThis, 'crypto', originals.crypto);
    else delete globalThis.crypto;
    URL.createObjectURL = originals.createObjectURL;
    URL.revokeObjectURL = originals.revokeObjectURL;
  };
}

function respondingWorker(maxThreads = 1) {
  return class MockWorker {
    constructor() {
      this.onmessage = null;
      this.onerror = null;
    }
    postMessage(command) {
      queueMicrotask(() => {
        const data = command === 'uci'
          ? 'id name Stockfish 19.0.1\noption name Threads type spin default 1 min 1 max ' + maxThreads + '\nuciok'
          : 'readyok';
        this.onmessage?.({ data });
      });
    }
    terminate() {}
  };
}

test('cancelled search retires an unresponsive worker before the next start', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const BaseWorker = respondingWorker();
  class UnresponsiveWorker extends BaseWorker {
    postMessage(command) {
      if (command === 'uci' || command === 'isready') super.postMessage(command);
    }
    terminate() { this.terminated = true; }
  }
  const restore = installBrowserMocks({
    fetch: async () => new Response('stockfish'),
    Worker: UnresponsiveWorker,
    verifiedEngine: true,
  });
  const engine = new Engine('lite');
  try {
    await engine.start();
    const retired = engine.worker;
    const lateError = retired.onerror;
    const lateMessage = retired.onmessage;
    const controller = new AbortController();
    const cancelled = assert.rejects(engine.search('position', [], 14, 3, {
      signal: controller.signal,
    }), { name: 'AbortError' });
    await Promise.resolve();
    controller.abort();
    const restart = engine.start();
    t.mock.timers.tick(1999);
    assert.equal(engine.worker, retired);
    t.mock.timers.tick(1);
    await cancelled;
    await restart;
    assert.equal(retired.terminated, true);
    const replacement = engine.worker;
    assert.notEqual(replacement, retired);
    lateMessage({ data: 'bestmove e2e4' });
    lateError({ message: 'Old worker crashed' });
    assert.equal(engine.worker, replacement);
    replacement.onerror({ message: 'Current worker crashed' });
    await engine.start();
    assert.notEqual(engine.worker, replacement);
  } finally {
    engine.dispose();
    restore();
  }
});

test('graceful cancellation drains bestmove and reuses the worker for the next search', async () => {
  const BaseWorker = respondingWorker();
  class ResponsiveWorker extends BaseWorker {
    postMessage(command) {
      if (command === 'uci' || command === 'isready') super.postMessage(command);
      if (command === 'stop') {
        this.stopped = true;
        queueMicrotask(() => this.onmessage?.({ data: 'bestmove d2d4' }));
      }
      if (command === 'go depth 14' && this.stopped) {
        queueMicrotask(() => this.onmessage?.({
          data: 'info depth 14 multipv 1 score cp 34 pv e2e4\nbestmove e2e4',
        }));
      }
    }
  }
  const restore = installBrowserMocks({
    fetch: async () => new Response('stockfish'),
    Worker: ResponsiveWorker,
    verifiedEngine: true,
  });
  const engine = new Engine('lite');
  try {
    await engine.start();
    const worker = engine.worker;
    const controller = new AbortController();
    const cancelled = assert.rejects(engine.search('position', [], 14, 1, {
      signal: controller.signal,
    }), { name: 'AbortError' });
    await Promise.resolve();
    controller.abort();
    await engine.start();
    await cancelled;
    const result = await engine.search('position', [], 14, 1);
    assert.equal(engine.worker, worker);
    assert.equal(result.best, 'e2e4');
    assert.equal(result.lines[0].value, 34);
  } finally {
    engine.dispose();
    restore();
  }
});

test('parallel workers keep their UCI results and queued positions separate', async () => {
  const first = new Engine('lite');
  const second = new Engine('lite');
  const attach = engine => {
    const commands = [];
    const worker = { postMessage: command => commands.push(command), terminate() {} };
    engine.attachWorker(worker);
    return { worker, commands };
  };
  const a = attach(first);
  const b = attach(second);
  try {
    const left = first.search('left', [], 14, 1);
    const queued = first.search('queued', [], 14, 1);
    const right = second.search('right', [], 14, 1);
    await Promise.resolve();
    assert.equal(a.commands.includes('position fen queued'), false);
    assert.equal(b.commands.includes('position fen right'), true);
    a.worker.onmessage({ data: 'info depth 14 multipv 1 score cp 11 pv e2e4' });
    b.worker.onmessage({ data: 'info depth 14 multipv 1 score cp -24 pv d2d4\nbestmove d2d4' });
    a.worker.onmessage({ data: 'bestmove e2e4' });
    assert.equal((await right).lines[0].value, -24);
    assert.equal((await left).lines[0].value, 11);
    await Promise.resolve();
    assert.equal(a.commands.includes('position fen queued'), true);
    b.worker.onmessage({ data: 'info depth 14 multipv 1 score cp 99 pv f2f4\nbestmove f2f4' });
    a.worker.onmessage({ data: 'info depth 14 multipv 1 score mate 2 pv c2c4\nbestmove c2c4' });
    const result = await queued;
    assert.equal(result.best, 'c2c4');
    assert.equal(result.lines[0].type, 'mate');
  } finally {
    first.dispose();
    second.dispose();
  }
});

test('engine can retry initialization after every source initially fails', async () => {
  let available = false;
  const restore = installBrowserMocks({
    fetch: async () => available ? ({ ok: true, arrayBuffer: async () => new TextEncoder().encode('worker fixture').buffer }) : ({ ok: false }),
    Worker: respondingWorker(),
    verifiedEngine: true,
  });
  const engine = new Engine('lite');
  try {
    await assert.rejects(engine.start(), /Não foi possível iniciar o Stockfish 19/);
    available = true;
    const initialized = await engine.start();
    assert.equal(initialized.name, 'Lite');
    assert.match(initialized.identity, /^Stockfish 19/);
    assert.strictEqual(await engine.start(), initialized);
  } finally {
    engine.dispose();
    restore();
  }
});

test('engine falls back after a Worker crash and keeps the successful initialization cached', async () => {
  let workerCount = 0;
  class FallbackWorker extends respondingWorker() {
    constructor() {
      super();
      workerCount++;
      this.crash = workerCount === 1;
    }
    postMessage(command) {
      if (this.crash && command === 'uci') {
        queueMicrotask(() => this.onerror?.({
          message: 'Worker boot failed',
          preventDefault() {},
        }));
        return;
      }
      super.postMessage(command);
    }
  }
  const restore = installBrowserMocks({
    fetch: async () => ({ ok: true, arrayBuffer: async () => new TextEncoder().encode('worker fixture').buffer }),
    Worker: FallbackWorker,
    verifiedEngine: true,
  });
  const engine = new Engine('lite');
  try {
    const initialized = await engine.start();
    assert.equal(initialized.name, 'Lite');
    assert.equal(workerCount, 2);
    assert.strictEqual(await engine.start(), initialized);
    assert.equal(workerCount, 2);
  } finally {
    engine.dispose();
    restore();
  }
});

test('MultiPV publishes lines from one depth even when a newer iteration is incomplete', async () => {
  const engine = new Engine('lite');
  engine.exchange = async (_commands, parse) => {
    parse('info depth 7 multipv 1 score cp 30 pv e2e4 e7e5');
    parse('info depth 7 multipv 2 score cp 20 pv d2d4 d7d5');
    parse('info depth 8 multipv 1 score cp 31 pv e2e4 e7e5');
    return parse('bestmove e2e4');
  };
  const updates = [];
  const result = await engine.search('fixture', [], 8, 2, { update: batch => updates.push(batch) });
  assert.deepEqual(updates.map(batch => batch.map(line => line.depth)), [[7, 7]]);
  assert.deepEqual(result.lines.map(line => line.depth), [8]);
  assert.equal(result.lines[0].pv[0], result.best);
});

test('progressive search can publish complete MultiPV from depth one', async () => {
  const engine = new Engine('lite');
  engine.exchange = async (_commands, parse) => {
    parse('info depth 1 multipv 1 score cp 12 pv e2e4 e7e5');
    parse('info depth 1 multipv 2 score cp 8 pv d2d4 d7d5');
    parse('info depth 2 multipv 1 score cp 18 pv e2e4 e7e5');
    parse('info depth 2 multipv 2 score cp 11 pv d2d4 d7d5');
    parse('info depth 3 multipv 1 score cp 19 pv e2e4 e7e5');
    return parse('bestmove e2e4');
  };
  const updates = [];
  try {
    await engine.search('fixture', [], 3, 2, {
      minPublishDepth: 1,
      update: batch => updates.push(batch),
    });
    assert.deepEqual(updates.map(batch => batch.map(line => line.depth)), [[1, 1], [2, 2]]);
  } finally {
    engine.dispose();
  }
});

test('Economy profile reuses the verified Stockfish 19 Lite worker with a smaller hash', async () => {
  const commands = [];
  const sources = [];
  class CapturingWorker extends respondingWorker() {
    postMessage(command) {
      commands.push(command);
      super.postMessage(command);
    }
  }
  const restore = installBrowserMocks({
    fetch: async source => {
      sources.push(String(source));
      return { ok: true, arrayBuffer: async () => new TextEncoder().encode('worker fixture').buffer };
    },
    Worker: CapturingWorker,
    verifiedEngine: true,
  });
  const engine = new Engine('economy');
  try {
    const profile = await engine.start();
    assert.equal(profile.name, 'Eco');
    assert.equal(profile.mode, 'economy');
    assert.equal(profile.version, '19.0.1');
    assert.equal(profile.file, 'stockfish-19-lite-single');
    assert.equal(profile.hash, 8);
    assert.equal(profile.threads, 1);
    assert.ok(commands.includes('setoption name Hash value 8'));
    assert.ok(commands.includes('setoption name Threads value 1'));
    assert.ok(sources.some(source => source.includes('stockfish-19-lite-single.js')));
  } finally {
    engine.dispose();
    restore();
  }
});

test('Economy analysis limits reduce search work without changing normal profiles', () => {
  assert.deepEqual(analysisLimits('economy', 'review', 18, 3), { depth: 12, lines: 3 });
  assert.deepEqual(analysisLimits('economy', 'live', 24, 5), { depth: 14, lines: 2 });
  assert.deepEqual(analysisLimits('lite', 'review', 18, 3), { depth: 18, lines: 3 });
  assert.deepEqual(analysisLimits('full', 'live', 24, 5), { depth: 24, lines: 5 });
});


test('Lite multithreaded WASM is selected only on an isolated browser and uses all but one logical core', async () => {
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const originalIsolation = Object.getOwnPropertyDescriptor(globalThis, 'crossOriginIsolated');
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { hardwareConcurrency: 8, deviceMemory: 4 },
  });
  Object.defineProperty(globalThis, 'crossOriginIsolated', { configurable: true, value: true });
  const sources = [];
  const commands = [];
  class CapturingWorker extends respondingWorker(512) {
    postMessage(command) {
      commands.push(command);
      super.postMessage(command);
    }
  }
  const restore = installBrowserMocks({
    fetch: async source => {
      sources.push(String(source));
      return { ok: true, arrayBuffer: async () => new TextEncoder().encode('worker fixture').buffer };
    },
    Worker: CapturingWorker,
    verifiedEngine: true,
    verifiedFile: 'stockfish-19-lite.js',
  });
  const engine = new Engine('lite');
  try {
    const profile = await engine.start();
    assert.equal(profile.name, 'Lite');
    assert.equal(profile.mode, 'lite');
    assert.equal(profile.file, 'stockfish-19-lite');
    assert.equal(profile.threads, 7);
    assert.equal(profile.hash, 64);
    assert.equal(profile.native, false);
    assert.ok(sources.some(source => source.includes('stockfish-19-lite.js')));
    assert.ok(commands.includes('setoption name Threads value 7'));
    assert.ok(commands.includes('setoption name Hash value 64'));
  } finally {
    engine.dispose();
    restore();
    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator);
    else delete globalThis.navigator;
    if (originalIsolation) Object.defineProperty(globalThis, 'crossOriginIsolated', originalIsolation);
    else delete globalThis.crossOriginIsolated;
  }
});

test('Full profile prefers the native ARM64 bridge and configures the device CPU', async () => {
  const originalBridge = Object.getOwnPropertyDescriptor(globalThis, 'MoveByMoveAndroid');
  const commands = [];
  let started = 0;
  let stopped = 0;
  const bridge = {
    supportsNativeStockfish: () => true,
    getNativeStockfishProcessorCount: () => 12,
    startNativeStockfish: () => { started++; return true; },
    sendNativeStockfishCommand(command) {
      commands.push(command);
      const response = command === 'uci'
        ? 'id name Stockfish 19\noption name Threads type spin default 1 min 1 max 512\nuciok'
        : command === 'isready' ? 'readyok' : null;
      if (response) {
        queueMicrotask(() => globalThis.__moveByMoveNativeStockfishReceive?.(response));
      }
      return true;
    },
    stopNativeStockfish: () => { stopped++; },
  };
  Object.defineProperty(globalThis, 'MoveByMoveAndroid', {
    configurable: true,
    value: bridge,
  });

  const engine = new Engine('full');
  try {
    const profile = await engine.start();
    assert.equal(started, 1);
    assert.equal(profile.native, true);
    assert.equal(profile.name, 'ARM64 nativo');
    assert.equal(profile.version, '19.0');
    assert.equal(profile.threads, 11);
    assert.equal(profile.hash, 64);
    assert.ok(commands.includes('setoption name Threads value ' + profile.threads));
    assert.ok(commands.includes('setoption name Hash value ' + profile.hash));
    assert.ok(!commands.some(command => command.includes('stockfish-19-single.js')));
  } finally {
    engine.dispose();
    assert.equal(stopped, 1);
    if (originalBridge) Object.defineProperty(globalThis, 'MoveByMoveAndroid', originalBridge);
    else delete globalThis.MoveByMoveAndroid;
  }
});

test('Lite profile prefers the native ARM64 build and configures its own available CPU threads', async () => {
  const originalBridge = Object.getOwnPropertyDescriptor(globalThis, 'MoveByMoveAndroid');
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const commands = [];
  let started = 0;
  let stopped = 0;
  const bridge = {
    supportsNativeLiteStockfish: () => true,
    getNativeStockfishLiteProcessorCount: () => 12,
    startNativeLiteStockfish: () => { started++; return true; },
    sendNativeStockfishCommand(command) {
      commands.push(command);
      const response = command === 'uci'
        ? 'id name Stockfish 19.0.1\noption name Threads type spin default 1 min 1 max 512\nuciok'
        : command === 'isready' ? 'readyok' : null;
      if (response) queueMicrotask(() => globalThis.__moveByMoveNativeStockfishReceive?.(response));
      return true;
    },
    stopNativeStockfish: () => { stopped++; },
  };
  Object.defineProperty(globalThis, 'MoveByMoveAndroid', { configurable: true, value: bridge });
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { hardwareConcurrency: 8, deviceMemory: 4 },
  });

  const engine = new Engine('lite');
  try {
    const profile = await engine.start();
    assert.equal(started, 1);
    assert.equal(profile.name, 'Lite');
    assert.equal(profile.mode, 'lite');
    assert.equal(profile.file, 'stockfish-19-lite-arm64');
    assert.equal(profile.version, '19.0.1');
    assert.equal(profile.native, true);
    assert.equal(profile.threads, 11);
    assert.equal(profile.hash, 64);
    assert.ok(commands.includes('setoption name Threads value 11'));
    assert.ok(commands.includes('setoption name Hash value 64'));
  } finally {
    engine.dispose();
    assert.equal(stopped, 1);
    if (originalBridge) Object.defineProperty(globalThis, 'MoveByMoveAndroid', originalBridge);
    else delete globalThis.MoveByMoveAndroid;
    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator);
    else delete globalThis.navigator;
  }
});

test('Engine only sends MultiPV changes when the requested line count changes', async () => {
  const sent = [];
  const engine = new Engine('lite');
  engine.exchange = async (commands, parse) => {
    sent.push(...commands);
    parse('info depth 8 multipv 1 score cp 35 pv e2e4 e7e5');
    if (commands.includes('setoption name MultiPV value 2')) {
      parse('info depth 8 multipv 2 score cp 20 pv d2d4 d7d5');
    }
    return parse('bestmove e2e4');
  };

  try {
    await engine.search('fixture', [], 8, 1);
    await engine.search('fixture', ['e2e4'], 8, 1);
    await engine.search('fixture', ['e2e4', 'e7e5'], 8, 2);
    assert.equal(sent.filter(command => command === 'setoption name MultiPV value 1').length, 1);
    assert.equal(sent.filter(command => command === 'setoption name MultiPV value 2').length, 1);
  } finally {
    engine.dispose();
  }
});

test('UCI lower and upper score bounds remain attached to their MultiPV lines', async () => {
  const engine = new Engine('lite');
  engine.exchange = async (_commands, parse) => {
    parse('info depth 12 multipv 1 score cp 42 lowerbound pv e2e4 e7e5');
    parse('info depth 12 multipv 2 score cp 18 upperbound pv d2d4 d7d5');
    return parse('bestmove e2e4');
  };
  try {
    const result = await engine.search('fixture', [], 12, 2);
    assert.equal(result.lines[0].bound, 'lowerbound');
    assert.equal(result.lines[1].bound, 'upperbound');
    assert.equal(result.lines.every(line => Number.isFinite(line.value)), true);
  } finally {
    engine.dispose();
  }
});
