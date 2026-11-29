import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readJson, writeJson } from '../tools/json-stream.mjs';

test('streaming JSON round-trips nested values, escaped text and Unicode', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'freechess-json-'));
  const file = join(directory, 'sample.json');
  const value = {
    schema: 2,
    title: 'xadrez "CAPS2"\\n♟️',
    enabled: true,
    empty: [],
    nested: { nullValue: null, score: -12.75 },
    games: [
      { pgn: '1. e4 {comentário\\ncom acento} e5', moves: ['e2e4', 'e7e5'] },
      { pgn: '1. d4\\tNf6', moves: [] },
    ],
  };

  try {
    await writeJson(file, value);
    assert.deepEqual(await readJson(file), value);
    assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), value);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('streaming JSON handles a large array without a whole-file stringify', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'freechess-json-large-'));
  const file = join(directory, 'large.json');
  const games = Array.from({ length: 12000 }, (_, index) => ({
    id: index,
    pgn: '1. e4 e5 2. Nf3 Nc6 '.repeat(8),
    accuracy: { white: 91.25, black: 88.5 },
  }));

  try {
    await writeJson(file, { games });
    const restored = await readJson(file);
    assert.equal(restored.games.length, games.length);
    assert.deepEqual(restored.games[0], games[0]);
    assert.deepEqual(restored.games.at(-1), games.at(-1));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('streaming JSON handles a string that starts at a read-chunk boundary', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'freechess-json-boundary-'));
  const file = join(directory, 'boundary.json');
  try {
    // The default read stream chunk is 64 KiB; put the opening quote at byte 65,535.
    await writeFile(file, ' '.repeat(64 * 1024 - 1) + '"boundary value"', 'utf8');
    assert.equal(await readJson(file), 'boundary value');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('streaming JSON reports malformed input', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'freechess-json-invalid-'));
  const file = join(directory, 'invalid.json');
  try {
    await writeFile(file, '{"games":[1,2,]}', 'utf8');
    await assert.rejects(readJson(file), SyntaxError);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
