import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { moveElapsedTimes, moveElapsedTimeDetails, normalizeTimeControl, formatElapsedTime } from '../dist/move-timing.js';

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

test('clock deltas are not inferred when the time-control increment is unknown', () => {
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


test('timing details retain their source and only normalize supported controls', () => {
  const details = moveElapsedTimeDetails(moves, [
    { fen: 'fen-1', comment: '[%emt 0:00:04.25] [%clk 0:04:58]' },
    { fen: 'fen-2', comment: '[%clk 0:04:57]' },
  ], '300+5');
  assert.deepEqual(details, [
    { seconds: 4.3, source: 'emt' },
    { seconds: 8, source: 'clk' },
    null,
    null,
  ]);
  assert.equal(normalizeTimeControl('300+5'), '300+5');
  assert.equal(normalizeTimeControl('300+5:00'), null);
});

test('explicit elapsed time remains valid without a TimeControl header', () => {
  const details = moveElapsedTimeDetails(moves, [
    { fen: 'fen-1', comment: '[%emt 0:00:04.25]' },
    { fen: 'fen-2', comment: '[%clk 0:04:57]' },
  ]);
  assert.deepEqual(details, [
    { seconds: 4.3, source: 'emt' },
    null,
    null,
    null,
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

test('a PGN starting midway through a game has no initial clock balance', () => {
  const setup = new Chess();
  setup.move('e4');
  setup.move('e5');
  const game = new Chess();
  game.loadPgn([
    '[SetUp "1"]',
    '[FEN "' + setup.fen() + '"]',
    '[TimeControl "300+5"]',
    '',
    '2. Nf3 {[%clk 0:03:00]} Nc6 {[%clk 0:03:15] [%emt 0:00:08]}',
    '3. Bc4 {[%clk 0:02:50]} Bc5 {[%clk 0:03:12]} *',
  ].join('\n'));
  assert.deepEqual(moveElapsedTimeDetails(game.history({ verbose: true }), game.getComments(), '300+5'), [
    null,
    { seconds: 8, source: 'emt' },
    { seconds: 15, source: 'clk' },
    { seconds: 8, source: 'clk' },
  ]);
});
