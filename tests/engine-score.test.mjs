import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exactScoreLines, hasBoundedScore, normalizeScoreBound } from '../dist/engine-score.js';

test('recognizes UCI lower and upper bounds in either parser or legacy flag form', () => {
  assert.equal(hasBoundedScore({ bound: 'lowerbound' }), true);
  assert.equal(hasBoundedScore({ bound: 'upperbound' }), true);
  assert.equal(hasBoundedScore({ lowerbound: true }), true);
  assert.equal(hasBoundedScore({ upperBound: true }), true);
  assert.equal(hasBoundedScore({ bound: null }), false);
  assert.equal(hasBoundedScore({ white: 25 }), false);
});

test('keeps only exact MultiPV scores for classification', () => {
  const lines = [
    { pv: ['e2e4'], white: 30 },
    { pv: ['d2d4'], white: 20, bound: 'upperbound' },
    { pv: ['c2c4'], white: 15, bound: 'lowerbound' },
  ];
  assert.deepEqual(exactScoreLines(lines), [lines[0]]);
  assert.deepEqual(exactScoreLines(null), []);
});

test('normalizes lower and upper bounds when converting side-to-move scores to White', () => {
  assert.equal(normalizeScoreBound('lowerbound', 1), 'lowerbound');
  assert.equal(normalizeScoreBound('upperbound', 1), 'upperbound');
  assert.equal(normalizeScoreBound('lowerbound', -1), 'upperbound');
  assert.equal(normalizeScoreBound('upperbound', -1), 'lowerbound');
  assert.equal(normalizeScoreBound('upperbound', -1, true), 'upperbound');
  assert.equal(normalizeScoreBound(undefined, -1), null);
});
