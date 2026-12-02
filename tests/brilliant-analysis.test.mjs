import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { analyzePieceSacrifice, analyzePromotionSacrifice } from '../dist/brilliant-analysis.js';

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
    '7k/8/2b5/8/B7/8/8/KR6 w - - 0 1',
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

test('recognizes the verified knight-for-promotion sacrifice in a real endgame', () => {
  const node = played('8/1B6/7b/p1P5/3k2p1/2N5/5P2/6K1 w - - 3 40', 'c6');
  const line = { pv: ['c5c6', 'd4c3', 'c6c7', 'h6d2', 'c7c8q'] };
  const evidence = analyzePromotionSacrifice(Chess, node, line);
  assert.equal(evidence.qualifies, true);
  assert.equal(evidence.piece, 'n');
  assert.equal(evidence.promotion, 'c7c8q');
  assert.equal(analyzePromotionSacrifice(Chess, { ...node, forced: true }, line).qualifies, false);
  assert.equal(analyzePromotionSacrifice(Chess, node, { pv: line.pv.slice(0, 4) }).qualifies, false);
  assert.equal(analyzePromotionSacrifice(Chess, node, { pv: ['c5c6', 'g4g3', 'c6c7', 'h6d2', 'c7c8q'] }).qualifies, false);
  assert.equal(analyzePromotionSacrifice(Chess, node, { pv: ['c5c6', 'd4c3', 'c6c7', 'h6d2', 'c7e8q'] }).qualifies, false);
});
