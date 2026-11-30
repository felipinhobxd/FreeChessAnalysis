import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { catalogRowToPuzzle, selectCatalogPuzzle } from '../dist/community-puzzle-catalog.js';
import { convertLichessPuzzleRow, parseCsvRecord } from '../tools/build-community-puzzle-catalog.mjs';

test('CSV parser preserves commas and escaped quotes inside quoted fields', () => {
  assert.deepEqual(parseCsvRecord('id,"position, with comma","a ""quoted"" value",tail'), [
    'id', 'position, with comma', 'a "quoted" value', 'tail',
  ]);
});

test('catalog importer plays the opponent first move before storing the solver position', () => {
  const row = convertLichessPuzzleRow({
    id: 'test01',
    rating: 1500,
    plays: 100,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    moves: 'e2e4 e7e5 g1f3',
    themes: 'opening short',
  }, Chess);

  assert.equal(row[0], 'test01');
  assert.equal(row[1], 1500);
  assert.equal(row[4], 'e2e4');
  assert.deepEqual(row[3], ['e7e5', 'g1f3']);
  const board = new Chess(row[2]);
  assert.equal(board.turn(), 'b');
  assert.equal(board.get('e4')?.type, 'p');
  assert.equal(board.get('e2'), undefined);
  assert.equal(board.get('g1')?.type, 'n');
  assert.equal(board.get('f3'), undefined);
});

test('catalog importer rejects malformed or illegal source solutions', () => {
  assert.throws(() => convertLichessPuzzleRow({
    id: 'bad01', rating: 1000, plays: 5,
    fen: 'not a FEN', moves: 'e2e4 e7e5', themes: 'opening',
  }, Chess));
  assert.throws(() => convertLichessPuzzleRow({
    id: 'bad02', rating: 1000, plays: 5,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    moves: 'e2e4 a7a4', themes: 'opening',
  }, Chess), /illegal/i);
});

const rows = [
  ['easy1', 700, 'fen', ['e2e4'], 'a2a3', ['fork'], 100],
  ['medium1', 1450, 'fen', ['e2e4'], 'a2a3', ['pin'], 100],
  ['hard1', 2200, 'fen', ['e2e4'], 'a2a3', ['fork', 'mateIn2'], 100],
];

test('catalog row conversion exposes only the fields required by the puzzle engine', () => {
  assert.deepEqual(catalogRowToPuzzle(rows[0]), {
    id: 'easy1', rating: 700, fen: 'fen', solution: ['e2e4'],
    lastMove: 'a2a3', themes: ['fork'], plays: 100,
  });
  assert.throws(() => catalogRowToPuzzle(['bad']), /Invalid/);
});

test('catalog selection respects rating and theme filters', () => {
  const selected = selectCatalogPuzzle(rows, {
    minRating: 1400, maxRating: 1800, theme: 'pin', random: () => 0,
  });
  assert.equal(selected[0], 'medium1');
  assert.equal(selectCatalogPuzzle(rows, { minRating: 800, maxRating: 900 }), null);
});

test('catalog selection avoids seen puzzles until the selected pool is exhausted', () => {
  const seen = new Set(['easy1']);
  assert.equal(selectCatalogPuzzle(rows, {
    minRating: 400, maxRating: 999, seenIds: seen, random: () => 0,
  }), null);
  assert.equal(selectCatalogPuzzle(rows, {
    minRating: 400, maxRating: 2400, seenIds: seen, random: () => 0,
  })[0], 'medium1');
});
