import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { analyzePieceSacrifice } from '../dist/brilliant-analysis.js';

function played(fen, san, extra = {}) {
  const board = new Chess(fen);
  const parent = { fen: board.fen() };
  const move = board.move(san);
  return { parent, move, fen: move.after, ...extra };
}

test('recognizes a voluntary knight offer with lasting material cost', () => {
  const node = played(
    '7k/8/4p3/8/8/2N5/8/K7 w - - 0 1',
    'Nd5'
  );
  const result = analyzePieceSacrifice(Chess, node);

  assert.equal(result.qualifies, true);
  assert.equal(result.piece, 'n');
  assert.equal(result.square, 'd5');
  assert.equal(result.netMaterialCost, 3);
  assert.equal(result.acceptingReply, 'e6d5');
});

test('rejects a bishop offer that is fully refunded by a same-square recapture', () => {
  const node = played(
    '7k/8/2b5/8/B7/8/8/1R5K w - - 0 1',
    'Bb5'
  );
  const result = analyzePieceSacrifice(Chess, node);

  assert.equal(result.qualifies, false);
  assert.equal(result.reason, 'offer-is-not-a-net-material-loss');
});

test('rejects a forced move even when it leaves a piece capturable', () => {
  const node = played(
    '7k/8/4p3/8/8/2N5/8/K7 w - - 0 1',
    'Nd5',
    { forced: true }
  );
  const result = analyzePieceSacrifice(Chess, node);

  assert.equal(result.qualifies, false);
  assert.equal(result.reason, 'not-a-voluntary-piece-move');
});

test('does not label pawn offers as piece sacrifices', () => {
  const node = played(
    '7k/8/8/4p3/8/8/4P3/K7 w - - 0 1',
    'e4'
  );
  const result = analyzePieceSacrifice(Chess, node);

  assert.equal(result.qualifies, false);
  assert.equal(result.reason, 'not-a-voluntary-piece-move');
});

test('fails closed when the source position or move is incomplete', () => {
  assert.equal(analyzePieceSacrifice(Chess, {}).qualifies, false);
  assert.equal(analyzePieceSacrifice(Chess, {
    move: { color: 'w', piece: 'n', from: 'c3', to: 'd5' }
  }).reason, 'missing-position');
});
