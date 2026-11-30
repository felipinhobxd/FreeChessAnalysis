import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOpeningTheoryNode } from '../dist/opening-theory.js';

function node(parent, fen) {
  return { parent, fen };
}

test('Theory stays active while every played position remains in the opening book', () => {
  const known = new Set(['after-e4', 'after-e4-e5', 'transposed-position']);
  const isBook = fen => known.has(fen);
  const root = { fen: 'start' };
  const e4 = node(root, 'after-e4');
  const e5 = node(e4, 'after-e4-e5');
  const transposition = node(e5, 'transposed-position');

  assert.equal(isOpeningTheoryNode(e4, isBook), true);
  assert.equal(isOpeningTheoryNode(e5, isBook), true);
  assert.equal(isOpeningTheoryNode(transposition, isBook), true);
});

test('Theory stops after leaving the book and does not resume on a later transposition', () => {
  const known = new Set(['after-e4', 'after-e4-e5', 'later-book-position']);
  const isBook = fen => known.has(fen);
  const root = { fen: 'start' };
  const e4 = node(root, 'after-e4');
  const e5 = node(e4, 'after-e4-e5');
  const departure = node(e5, 'outside-book');
  const accidentalMatch = node(departure, 'later-book-position');

  assert.equal(isOpeningTheoryNode(e4, isBook), true);
  assert.equal(isOpeningTheoryNode(e5, isBook), true);
  assert.equal(isOpeningTheoryNode(departure, isBook), false);
  assert.equal(isOpeningTheoryNode(accidentalMatch, isBook), false);
});

test('a game that starts outside the book cannot acquire Theory after a later match', () => {
  const root = { fen: 'custom-start' };
  const first = node(root, 'outside-book');
  const later = node(first, 'later-book-position');
  const isBook = fen => fen === 'later-book-position';

  assert.equal(isOpeningTheoryNode(first, isBook), false);
  assert.equal(isOpeningTheoryNode(later, isBook), false);
});

test('opening-book lookup is memoized for immutable nodes', () => {
  const root = { fen: 'start' };
  const first = node(root, 'after-e4');
  let calls = 0;
  const isBook = () => { calls++; return true; };

  assert.equal(isOpeningTheoryNode(first, isBook), true);
  assert.equal(isOpeningTheoryNode(first, isBook), true);
  assert.equal(calls, 1);
});
