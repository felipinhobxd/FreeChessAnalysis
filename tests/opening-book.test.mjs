import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { isOpeningPosition, openingBookStats } from '../dist/opening-book.js';

function positionAfter(moves) {
  const board = new Chess();
  for (const san of moves) assert.ok(board.move(san), 'legal move: ' + san);
  return board.fen();
}

test('opening book recognizes long named opening positions, not just the first two plies', () => {
  const spanish = positionAfter(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6']);
  const catalan = positionAfter(['d4', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2']);
  assert.equal(isOpeningPosition(spanish), true);
  assert.equal(isOpeningPosition(catalan), true);
});

test('opening lookup uses the actual position and ignores move counters', () => {
  const fen = positionAfter(['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']);
  const fields = fen.split(' ');
  const alternateCounters = [...fields.slice(0, 4), '17', '42'].join(' ');
  assert.equal(isOpeningPosition(fen), true);
  assert.equal(isOpeningPosition(alternateCounters), true);
  assert.equal(isOpeningPosition(new Chess().fen()), false);
});

test('the bundled opening index is populated from its CC0 source', () => {
  assert.ok(openingBookStats.openingLines > 1000);
  assert.ok(openingBookStats.positions > 1000);
  assert.equal(openingBookStats.source, 'lichess-org/chess-openings · CC0 1.0');
});
