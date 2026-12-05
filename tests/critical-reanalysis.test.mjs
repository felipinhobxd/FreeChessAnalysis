import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectCriticalReanalysis } from '../dist/critical-reanalysis.js';

function node({
  classification = null,
  before = { type: 'cp', white: 20, depth: 14 },
  after = { type: 'cp', white: 20, depth: 14 },
  history = [],
  move = { from: 'e2', to: 'e4', color: 'w', san: 'e4' },
  bounded = false,
  terminal = false,
} = {}) {
  const parent = { fen: '8/8/8/8/8/8/4K3/7k w - - 0 1' };
  return {
    parent,
    move,
    fen: '8/8/8/8/8/8/4K3/7k b - - 0 1',
    terminal: terminal ? { type: 'cp', value: 0, white: 0, depth: 0, pv: [] } : null,
    classification,
    scoreBounded: bounded,
    evaluation: after,
    coach: {
      before,
      after,
      choices: [before],
      best: 'e2e4',
      searchHistory: history,
    },
    searchHistory: history,
  };
}

const base = () => [
  { fen: '8/8/8/8/8/8/4K3/7k w - - 0 1', evaluation: { type: 'cp', white: 20 }, lines: [] },
  node(),
  node(),
  node(),
];

test('selects severe classifications before lower-priority candidates', () => {
  const path = base();
  path[1] = node({ classification: 'mistake' });
  path[2] = node({ classification: 'blunder' });
  path[3] = node({ classification: 'brilliant' });

  const result = selectCriticalReanalysis(path, { maxMoves: 2, maxPositions: 4 });
  assert.deepEqual(result.moves.map(item => item.index), [2, 1]);
  assert.deepEqual(result.positions, [0, 1, 2]);
  assert.ok(result.moves[0].reasons.includes('classification:blunder'));
});

test('adds unstable search histories even when the initial class is not severe', () => {
  const path = base();
  path[1] = node({
    classification: 'best',
    history: [
      { depth: 8, bestMove: 'e2e4' },
      { depth: 10, bestMove: 'd2d4' },
      { depth: 12, bestMove: 'e2e4' },
      { depth: 14, bestMove: 'c2c4' },
    ],
  });

  const result = selectCriticalReanalysis(path);
  assert.equal(result.moves.length, 1);
  assert.ok(result.moves[0].reasons.includes('unstable-best-move'));
  assert.ok(result.positions.includes(0));
  assert.ok(result.positions.includes(1));
});

test('selects late-emerging best moves and mate positions', () => {
  const path = base();
  path[1] = node({
    classification: 'excellent',
    history: [
      { depth: 7, bestMove: 'd2d4' },
      { depth: 10, bestMove: 'd2d4' },
      { depth: 14, bestMove: 'e2e4' },
    ],
  });
  path[2] = node({
    classification: 'best',
    before: { type: 'mate', white: 1, value: 3, depth: 14 },
  });

  const result = selectCriticalReanalysis(path);
  assert.equal(result.moves.length, 2);
  assert.ok(result.moves.some(item => item.reasons.includes('late-best-move')));
  assert.ok(result.moves.some(item => item.reasons.includes('mate-position')));
});

test('bounded scores are selected for recovery instead of being discarded', () => {
  const path = base();
  path[1] = node({
    classification: null,
    before: { type: 'cp', white: 30, depth: 14, bound: 'lowerbound' },
  });
  const result = selectCriticalReanalysis(path);
  assert.equal(result.moves.length, 1);
  assert.ok(result.moves[0].reasons.includes('bounded-score'));
});

test('a terminal after-position reserves only the searchable parent position', () => {
  const path = base();
  path[1] = node({ classification: 'blunder', terminal: true });
  const result = selectCriticalReanalysis(path);
  assert.deepEqual(result.positions, [0]);
});

test('respects position and move budgets without splitting a before/after pair', () => {
  const path = base();
  path[1] = node({ classification: 'blunder' });
  path[2] = node({ classification: 'mistake' });
  const result = selectCriticalReanalysis(path, { maxMoves: 5, maxPositions: 2 });
  assert.deepEqual(result.moves.map(item => item.index), [1]);
  assert.deepEqual(result.positions, [0, 1]);
});

test('does not reanalyze ordinary stable moves or incomplete paths', () => {
  const path = base();
  path[1] = node({ classification: 'best' });
  path[2] = node({ classification: 'good' });
  assert.deepEqual(selectCriticalReanalysis(path), { moves: [], positions: [] });
  assert.deepEqual(selectCriticalReanalysis(null), { moves: [], positions: [] });
});

test('prioritizes live boundary inaccuracies over already-decided blunders', () => {
  const path = base();
  path[1] = node({
    classification: 'blunder',
    before: { type: 'cp', white: 700, depth: 12 },
    after: { type: 'cp', white: 520, depth: 12 },
  });
  path[2] = node({
    classification: 'inaccuracy',
    before: { type: 'cp', white: 40, depth: 12 },
    after: { type: 'cp', white: -40, depth: 12 },
  });
  const result = selectCriticalReanalysis(path, { maxMoves: 1, maxPositions: 2 });
  assert.deepEqual(result.moves.map(item => item.index), [2]);
  assert.ok(result.moves[0].reasons.includes('boundary-inaccuracy'));
});
