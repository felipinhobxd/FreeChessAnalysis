#!/usr/bin/env node
import { createWriteStream } from 'node:fs';
import { mkdtemp, unlink, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createInterface } from 'node:readline';
import { Chess } from 'chess.js';
import { createPuzzleSampler, parseCsvLine } from '../dist/lichess-puzzle-sampling.js';

const args = new Map(process.argv.slice(2).map((value, index, all) =>
  value.startsWith('--') ? [value.slice(2), all[index + 1]] : null
).filter(Boolean));
const perTheme = Math.max(1, Math.min(20, Number(args.get('per-theme') || 4)));
const output = resolve(args.get('output') || 'artifacts/lichess-real-puzzles.json');
const archiveUrl = process.env.LICHESS_PUZZLE_URL || 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const directory = await mkdtemp(resolve(tmpdir(), 'move-by-move-lichess-'));
const archivePath = resolve(directory, 'puzzles.csv.zst');

try {
  process.stdout.write('Baixando o banco público de puzzles do Lichess…\n');
  const response = await fetch(archiveUrl, { redirect: 'follow', signal: AbortSignal.timeout(15 * 60 * 1000) });
  if (!response.ok || !response.body) throw new Error('Download do banco Lichess falhou: HTTP ' + response.status);
  await pipeline(Readable.fromWeb(response.body), createWriteStream(archivePath));
  process.stdout.write('Descompactando e selecionando puzzles por tema…\n');
  const decoder = spawn('zstd', ['-dc', archivePath], { stdio: ['ignore', 'pipe', 'inherit'] });
  const decoderClosed = new Promise((resolveClose, rejectClose) => {
    decoder.once('error', rejectClose);
    decoder.once('close', (code, signal) => resolveClose({ code, signal }));
  });
  const lines = createInterface({ input: decoder.stdout, crlfDelay: Infinity });
  let headers = null;
  let processed = 0;
  const sampler = createPuzzleSampler({ perTheme, seed: 0x19a2026 });
  for await (const line of lines) {
    if (!headers) { headers = parseCsvLine(line); continue; }
    if (!line) continue;
    const values = parseCsvLine(line);
    if (values.length !== headers.length) continue;
    const row = Object.fromEntries(headers.map((header, index) => [header, values[index]]));
    sampler.add(row, Chess);
    processed++;
    if (processed % 250000 === 0) process.stdout.write(processed.toLocaleString('en-US') + ' linhas verificadas…\n');
  }
  const { code, signal } = await decoderClosed;
  if (code !== 0) throw new Error('zstd terminou com código ' + code + (signal ? ' (' + signal + ')' : '') + '.');
  const report = sampler.report();
  if (!report.puzzles.length) throw new Error('Nenhum puzzle elegível foi encontrado. O formato do banco pode ter mudado.');
  await mkdir(resolve(output, '..'), { recursive: true });
  const { writeFile } = await import('node:fs/promises');
  await writeFile(output, JSON.stringify(report, null, 2));
  process.stdout.write(JSON.stringify({
    output, rowsSeen: report.rowsSeen, eligible: report.eligible, rejected: report.rejected,
    availableByTheme: report.availableByTheme,
    selected: report.puzzles.length,
  }, null, 2) + '\n');
} finally {
  await unlink(archivePath).catch(() => {});
  const { rm } = await import('node:fs/promises');
  await rm(directory, { recursive: true, force: true });
}
