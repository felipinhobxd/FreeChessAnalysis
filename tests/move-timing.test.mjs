import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { moveElapsedTimeDetails, moveElapsedTimes, formatElapsedTime } from '../dist/move-timing.js';

const moves = [
  { color: 'w', before: new Chess().fen(), after: 'fen-1' },
  { color: 'b', after: 'fen-2' },
  { color: 'w', after: 'fen-3' },
  { color: 'b', after: 'fen-4' },
];

test('explicit elapsed-time annotations are preferred and parsed in seconds', () => {
  const times = moveElapsedTimes(moves, [
    { fen: 'fen-1', comment: '[%emt 0:00:04.25]' },
    { fen: 'fen-2', comment: '{[%emt 0:01:02.5]}' },
  ], '300+5');
  assert.deepEqual(times, [4.3, 62.5, null, null]);
});

test('clock annotations use the starting clock and increment when available', () => {
  const times = moveElapsedTimes(moves, [
    { fen: 'fen-1', comment: '[%clk 0:04:58.0]' },
    { fen: 'fen-2', comment: '[%clk 0:04:57.0]' },
    { fen: 'fen-3', comment: '[%clk 0:04:49.5]' },
    { fen: 'fen-4', comment: '[%clk 0:04:50.0]' },
  ], '300+5');
  assert.deepEqual(times, [7, 8, 13.5, 12]);
});

test('without a simple time control clock deltas cannot assume a zero increment', () => {
  const times = moveElapsedTimes(moves, [
    { fen: 'fen-1', comment: '[%clk 0:04:58]' },
    { fen: 'fen-2', comment: '[%clk 0:04:57]' },
    { fen: 'fen-3', comment: '[%clk 0:04:40]' },
    { fen: 'fen-4', comment: '[%clk 0:04:40]' },
  ]);
  assert.deepEqual(times, [null, null, null, null]);
});

test('a missing clock breaks the chain instead of attributing multiple moves to one', () => {
  const times = moveElapsedTimes(moves, [
    { fen: 'fen-1', comment: '[%clk 0:04:58]' },
    { fen: 'fen-3', comment: '[%clk 0:04:40]' },
  ], '300+0');
  assert.deepEqual(times, [2, null, 18, null]);
});

test('repeated FEN comments are omitted because chess.js stores comments by FEN', () => {
  const repeated = [moves[0], { ...moves[1], after: 'fen-1' }];
  const times = moveElapsedTimes(repeated, [
    { fen: 'fen-1', comment: '[%emt 0:00:03]' },
  ]);
  assert.deepEqual(times, [null, null]);
});

test('malformed, negative and excessive values are ignored', () => {
  const invalidMoves = [
    { color: 'w', after: 'fen-1' },
    { color: 'w', after: 'fen-2' },
    { color: 'w', after: 'fen-3' },
  ];
  const times = moveElapsedTimes(invalidMoves, [
    { fen: 'fen-1', comment: '[%emt -0:00:03]' },
    { fen: 'fen-2', comment: '[%emt 1:99:99]' },
    { fen: 'fen-3', comment: '[%emt 2:00:00]' },
  ]);
  assert.deepEqual(times, [null, null, null]);
});

test('a PGN fragment does not infer its initial clock and uses later trusted anchors', () => {
  const fragment = [ { ...moves[0], before: undefined }, moves[2] ];
  const times = moveElapsedTimeDetails(fragment, [
    { fen: 'fen-1', comment: '[%clk 0:01:54]' },
    { fen: 'fen-3', comment: '[%clk 0:01:47]' },
  ], '300+2');
  assert.deepEqual(times, [
    { seconds: null, source: null, clockBefore: null, clockAfter: 114 },
    { seconds: 9, source: 'clk', clockBefore: 114, clockAfter: 107 },
  ]);
});

test('formatting stays compact for move-list badges', () => {
  assert.equal(formatElapsedTime(4.25), '4.3s');
  assert.equal(formatElapsedTime(64.9), '1:04');
  assert.equal(formatElapsedTime(-1), null);
  assert.equal(formatElapsedTime(Infinity), null);
});


test('chess.js PGN comments align with the resulting position for every move', () => {
  const chess = new Chess();
  chess.loadPgn([
    '[Event "Clock sample"]',
    '[TimeControl "300+5"]',
    '',
    '1. e4 {[%clk 0:04:58.0]} e5 {[%clk 0:04:57.0]}',
    '2. Nf3 {[%clk 0:04:49.5]} Nc6 {[%clk 0:04:50.0]} *'
  ].join(String.fromCharCode(10)));
  const moves = chess.history({ verbose: true });
  const elapsed = moveElapsedTimes(moves, chess.getComments(), chess.getHeaders().TimeControl);
  assert.deepEqual(elapsed, [7, 8, 13.5, 12]);
});

test('remaining clock is recorded even when no increment is known', () => {
  const [timing, missing] = moveElapsedTimeDetails(moves, [
    { fen: 'fen-1', comment: '[%clk 0:00:00]' },
  ]);
  assert.equal(timing.clockAfter, 0);
  assert.equal(timing.seconds, null);
  assert.equal(missing, null);
});
