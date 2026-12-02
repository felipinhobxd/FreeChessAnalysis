import assert from 'node:assert/strict';
import test from 'node:test';
import { batchLimit, splitBatchPgn } from '../dist/batch-pgn.js';

test('splits an export into up to ten independent games with CRLF and BOM', () => {
  const games = Array.from({length: batchLimit}, (_, index) =>
    `[Event "${index + 1}"]\r\n[White "Player"]\r\n\r\n1. e4 e5 1/2-1/2`);
  const parsed = splitBatchPgn('\uFEFF' + games.join('\r\n\r\n'));
  assert.equal(parsed.length, 10);
  assert.match(parsed.at(-1), /Event "10"/);
});

test('preserves tag-like text in comments and keeps a single headerless game', () => {
  const input = '1. e4 {\n[Event "not a header"]\n} e5 *\n\n[Event "real"]\n\n1. d4 *';
  const games = splitBatchPgn(input);
  assert.deepEqual(games, ['1. e4 {\n[Event "not a header"]\n} e5 *', '[Event "real"]\n\n1. d4 *']);
  assert.deepEqual(splitBatchPgn(' \r\n'), []);
});
