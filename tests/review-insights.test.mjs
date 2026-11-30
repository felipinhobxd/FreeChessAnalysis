import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarizeReview } from '../dist/review-insights.js';

function makeNode(color, classification = 'good', extra = {}) {
  return {
    move: { color, san: 'Nf3' },
    parent: { fen: 'position' },
    classification,
    coach: { before: { value: 0.8 }, after: { value: 0.7 } },
    ...extra,
  };
}

const expectedPointsLoss = (before, after) => before.value - after.value;

test('finds a repeated tactical motif for one side without attributing it to the opponent', () => {
  const white = [
    makeNode('w', 'chance-lost', { chanceLost: { motif: 'fork' } }),
    makeNode('w', 'mistake', { chanceLost: { motif: 'fork' }, coach: { before: { value: .9 }, after: { value: .2 } } }),
    ...Array.from({ length: 4 }, () => makeNode('w')),
  ];
  const black = Array.from({ length: 6 }, () => makeNode('b'));
  const insights = summarizeReview([{}, ...white, ...black], {
    phaseForPosition: () => 'middlegame',
    expectedPointsLoss,
  });
  assert.equal(insights[0].status, 'ready');
  assert.equal(insights[0].focus?.kind, 'motif');
  assert.equal(insights[0].focus?.key, 'fork');
  assert.equal(insights[0].focus?.count, 2);
  assert.equal(insights[0].worstMove, white[1]);
  assert.equal(insights[1].focus, null);
  assert.equal(insights[1].errors, 0);
});

test('reports a weak phase only when it has enough decisions and repeated errors', () => {
  const moves = [
    makeNode('w', 'blunder'),
    makeNode('w', 'mistake'),
    makeNode('w'),
    makeNode('w'),
    makeNode('w'),
    makeNode('w'),
  ];
  const insights = summarizeReview([{}, ...moves], {
    phaseForPosition: (_fen, ply) => ply <= 4 ? 'opening' : 'endgame',
    expectedPointsLoss,
  });
  assert.equal(insights[0].focus?.kind, 'phase');
  assert.equal(insights[0].focus?.key, 'opening');
  assert.equal(insights[0].focus?.count, 2);
});

test('does not claim a recurring pattern from a short game or a single mistake', () => {
  const short = summarizeReview([{}, makeNode('w', 'blunder'), ...Array.from({ length: 4 }, () => makeNode('w'))], {
    phaseForPosition: () => 'middlegame',
    expectedPointsLoss,
  });
  assert.equal(short[0].status, 'short');
  assert.equal(short[0].focus, null);

  const single = summarizeReview([{}, makeNode('w', 'mistake'), ...Array.from({ length: 5 }, () => makeNode('w'))], {
    phaseForPosition: () => 'middlegame',
    expectedPointsLoss,
  });
  assert.equal(single[0].status, 'ready');
  assert.equal(single[0].focus, null);
});

test('ignores forced and theory moves when counting learning decisions', () => {
  const moves = [
    makeNode('w', 'blunder', { forced: true }),
    makeNode('w', 'theory'),
    ...Array.from({ length: 6 }, () => makeNode('w')),
  ];
  const insights = summarizeReview([{}, ...moves], { phaseForPosition: () => 'opening' });
  assert.equal(insights[0].decisions, 6);
  assert.equal(insights[0].errors, 0);
  assert.equal(insights[0].focus, null);
});
