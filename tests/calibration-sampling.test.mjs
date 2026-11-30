import test from 'node:test';
import assert from 'node:assert/strict';
import { streamJsonArray } from '../tools/stream-json-array.mjs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { allocateProportional, allocateWeighted, gameLengthBand, playerSplit, pgnPlyCount, ratingBand, resultFromPgn } from '../tools/calibration-split.mjs';

test('player split is deterministic and stable for pseudonymized keys', () => {
  for (const player of ['p_' + 'a'.repeat(64), 'p_' + 'b'.repeat(64), 'p_' + 'c'.repeat(64)]) {
    assert.equal(playerSplit(player), playerSplit(player));
    assert.ok(['train', 'test'].includes(playerSplit(player)));
  }
});
test('rating buckets cover the calibration range', () => {
  assert.equal(ratingBand(399), '<800');
  assert.equal(ratingBand(800), '800-1199');
  assert.equal(ratingBand(1199), '800-1199');
  assert.equal(ratingBand(1200), '1200-1599');
  assert.equal(ratingBand(2000), '2000-2399');
  assert.equal(ratingBand(2400), '2400+');
  assert.equal(ratingBand(Number.NaN), 'unknown');
});
test('game length and PGN parsing distinguish short and long games', () => {
  const pgn = '[Event "Test"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 1-0';
  assert.equal(pgnPlyCount(pgn), 6);
  assert.equal(resultFromPgn(pgn), '1-0');
  assert.equal(resultFromPgn('[Result "1/2-1/2"]\n\n1. e4 1/2-1/2'), '1/2-1/2');
  assert.equal(gameLengthBand(39), '20-39');
  assert.equal(gameLengthBand(40), '40-59');
  assert.equal(gameLengthBand(60), '60-79');
  assert.equal(gameLengthBand(80), '80+');
});
test('proportional allocation respects budget, capacities and rare strata', () => {
  const entries = [{ key: 'common', count: 100 }, { key: 'rare', count: 10 }, { key: 'tiny', count: 2 }];
  const quotas = allocateProportional(entries, 50);
  assert.equal([...quotas.values()].reduce((sum, value) => sum + value, 0), 50);
  for (const entry of entries) assert.ok(quotas.get(entry.key) <= entry.count);
  assert.ok(quotas.get('rare') >= 1);
  assert.ok(quotas.get('tiny') >= 1);
});
test('proportional allocation never invents records and fills available capacity', () => {
  const entries = [{ key: 'a', count: 3 }, { key: 'b', count: 2 }];
  assert.deepEqual([...allocateProportional(entries, 20)], [['a', 3], ['b', 2]]);
  assert.deepEqual([...allocateProportional(entries, 0)], [['a', 0], ['b', 0]]);
});
test('weighted split allocation targets a larger holdout and respects caps', () => {
  const normal = allocateWeighted([{ key: 'train', count: 1000 }, { key: 'test', count: 1000 }], 200, { train: 0.70, test: 0.30 });
  assert.equal(normal.get('train'), 140);
  assert.equal(normal.get('test'), 60);
  const capped = allocateWeighted([{ key: 'train', count: 1000 }, { key: 'test', count: 10 }], 200, { train: 0.70, test: 0.30 });
  assert.equal(capped.get('test'), 10);
  assert.equal([...capped.values()].reduce((sum, value) => sum + value, 0), 200);
});

test('stream reader skips escaped games markers and parses records across chunks', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'caps2-stream-test-'));
  const path = join(directory, 'fixture.json');
  const decoy = 'prefix '.repeat(9000) + 'literal text "games": [ inside a JSON string';
  const expected = [
    { id: 'first', pgn: '1. e4 {comment with ] and } e5', nested: [1, { value: 'quoted "text"' }] },
    { id: 'second', text: 'escaped backslash \\ and bracket ] and brace }' },
  ];
  try {
    await writeFile(path, JSON.stringify({ note: decoy, metadata: { ignored: true }, games: expected }), 'utf8');
    const actual = [];
    for await (const item of streamJsonArray(path, 'games')) actual.push(item);
    assert.deepEqual(actual, expected);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
