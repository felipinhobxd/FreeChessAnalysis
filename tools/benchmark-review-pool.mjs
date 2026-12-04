import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { performance } from 'node:perf_hooks';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { Chess } from 'chess.js';

const require = createRequire(import.meta.url);
const binary = join(dirname(require.resolve('stockfish/package.json')), 'bin', 'stockfish-19-lite.js');

async function worker(threads, hash) {
  const engine = spawn(process.execPath, [binary], { stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true });
  const reader = createInterface({ input: engine.stdout });
  const lines = reader[Symbol.asyncIterator]();
  const send = command => engine.stdin.write(command + '\n');
  async function until(prefix) {
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      engine.kill();
    }, 90_000);
    try {
      for (;;) {
        const result = await lines.next();
        if (result.done) throw new Error(timedOut
          ? 'Stockfish timed out after 90 s waiting for ' + prefix
          : 'Stockfish output closed before ' + prefix);
        if (result.value.startsWith(prefix)) return result.value;
      }
    } finally { clearTimeout(timeout); }
  }
  try {
    send('uci');
    await until('uciok');
    send('setoption name Threads value ' + threads);
    send('setoption name Hash value ' + hash);
    send('setoption name MultiPV value 3');
    send('isready');
    await until('readyok');
    return { engine, send, until, close() { send('quit'); reader.close(); } };
  } catch (error) {
    engine.kill();
    throw error;
  }
}

const positions = Number(process.argv[2] || 101);
const depth = Number(process.argv[3] || 14);
const chess = new Chess();
const history = [''];
let seed = 31;
const sequence = [];
while (history.length < positions) {
  const legal = chess.moves({ verbose: true });
  if (!legal.length) throw new Error('Fixture ended early');
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  const move = legal[seed % legal.length];
  chess.move(move);
  sequence.push(move.from + move.to + (move.promotion || ''));
  history.push(sequence.join(' '));
}

for (const count of [1, 2, 4]) {
  const start = performance.now();
  const workers = await Promise.all(Array.from({ length: count }, () => worker(4 / count, 128 / count)));
  const ready = performance.now();
  let next = 0;
  let first;
  try {
    const bestMoves = [];
    await Promise.all(workers.map(async ({ send, until }) => {
      while (next < history.length) {
        const index = next++;
        send('position startpos' + (history[index] ? ' moves ' + history[index] : ''));
        send('go depth ' + depth);
        try {
          bestMoves[index] = (await until('bestmove ')).split(' ')[1];
        } catch (error) {
          throw new Error(`${count} workers, ${4 / count} threads and ${128 / count} MiB per worker, position ${index + 1}/${history.length}, depth ${depth}: ${error.message}`, { cause: error });
        }
        first ??= performance.now();
        if (index % 20 === 0) console.error(count + ' worker(s): position ' + (index + 1) + '/' + positions);
      }
    }));
    console.log(JSON.stringify({ workers: count, threads: 4, hashMiB:128, positions, depth, multiPV:3,
      readyMs:Math.round(ready-start), firstMs:Math.round(first-start), totalMs:Math.round(performance.now()-start), bestMoves }));
  } finally {
    for (const engine of workers) engine.close();
  }
}
