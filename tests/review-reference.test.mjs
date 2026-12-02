import assert from 'node:assert/strict';
import test from 'node:test';
import { ratingEvidence } from '../dist/game-rating.js';
import { classifyReviewMove } from '../dist/review-classification.js';

const cp = white => ({ type: 'cp', white, depth: 18 });

test('rating evidence does not count a bounded evaluation as an exact decision', () => {
  const decision = { before: cp(0), after: cp(0) };
  const decisions = Array.from({ length: 10 }, () => decision);
  const bounded = { ...decision, after: { ...cp(-500), bound: 'upperbound' } };
  assert.deepEqual(ratingEvidence([...decisions, bounded], 1), ratingEvidence(decisions, 1));
  assert.equal(ratingEvidence([...decisions.slice(1), bounded], 1), null);
});

test('an exact decisive swing takes precedence over a missed tactic', () => {
  assert.equal(classifyReviewMove({
    side: 'w', before: cp(45), after: cp(-649),
    timeClass: 'rapid', ratingDifference: 73, chanceLost: true,
  }), 'blunder');
});

test('a missed win that leaves a playable position stays a missed opportunity', () => {
  assert.equal(classifyReviewMove({
    side: 'w', before: cp(230), after: cp(10),
    timeClass: 'rapid', ratingDifference: 0, chanceLost: true,
  }), 'chance-lost');
});
