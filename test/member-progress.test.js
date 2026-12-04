import assert from 'node:assert/strict';
import test from 'node:test';
import { profileProgress } from '../dist/member-progress.js';
import { profileHandle } from '../dist/account-rail.js';

function review(day, decisions, errors, { white = 'Player', black = 'Opponent', side = 'w' } = {}) {
  const stats = { decisions, errors, phases: { opening: { decisions, errors } } };
  return {
    data: { pgn: `[White "${white}"]\n[Black "${black}"]\n[Date "${day}"]\n1. e4` },
    analysis: { positions: [] },
    metrics: { version: 1, sides: { [side]: stats } },
  };
}

test('weights by decisions, matches the player on either side, and leaves missing months blank', () => {
  const stats = profileProgress([
    review('2026.01.01', 10, 5),
    review('2026.03.11', 90, 0, { white: 'Opponent', black: 'PLAYER', side: 'b' }),
    review('2026.03.01', 20, 10, { white: 'Someone else' }),
    review('2026.03.01', 20, 30),
    review('2026.02.30', 20, 2),
  ], ['player']);
  assert.deepEqual(stats.totals, { games: 3, decisions: 120, errors: 7, rate: 7 / 120 });
  assert.deepEqual(stats.months.map(row => row.rate), [0.5, null, 0]);
  assert.equal(stats.delta, null);
  assert.equal(stats.focus, null);
});

test('uses two equal samples and marks a practice phase only with enough observations', () => {
  const games = Array.from({ length: 20 }, (_, index) =>
    review('2026.04.' + String(index + 1).padStart(2, '0'), 10, index < 10 ? 5 : 2));
  const stats = profileProgress(games, ['Player']);
  assert.equal(stats.latest.rate, 0.2);
  assert.equal(stats.previous.rate, 0.5);
  assert.equal(stats.delta, -0.3);
  assert.equal(stats.focus.phase, 'opening');
});

test('the account link uses the same normalized nickname as the profile route', () => {
  assert.equal(profileHandle('João da Silva !!'), 'joao-da-silva');
  assert.equal(profileHandle('!!!'), '');
});

test('keeps missing brilliant counts distinct from confirmed zero', () => {
  const old = review('2026.04.01', 10, 3);
  const current = review('2026.04.02', 30, 3);
  current.accuracy = { w: 80, b: 92 };
  current.metrics.sides.w.brilliants = 0;
  current.metrics.sides.w.blunders = 1;
  const progress = profileProgress([old, current], ['Player']);
  assert.equal(progress.summary.accuracy, 0.8);
  assert.equal(progress.summary.opening.rate, 6 / 40);
  assert.deepEqual(progress.summary.brilliants, { count: 0, games: 1 });
  assert.deepEqual(progress.history.map(row => row.brilliants), [null, 0]);
});

test('tracks phase error rates and links each dated chart point to its saved review', () => {
  const games = Array.from({ length: 20 }, (_, index) => {
    const game = review('2026.04.' + String(index + 1).padStart(2, '0'), 20, 2);
    game.id = 'study-' + index;
    game.accuracy = { w: index < 10 ? 65 : 80 };
    game.metrics.sides.w.phases.endgame = { decisions: 5, errors: 2 };
    return game;
  });
  const progress = profileProgress(games, ['Player']);
  assert.equal(progress.history.at(-1).id, 'study-19');
  assert.equal(progress.history.at(-1).endgame, 0.4);
  assert.equal(progress.history.at(-1).middlegame, null);
  assert.ok(Math.abs(progress.recentAccuracy - 0.8) < 1e-10);
  assert.ok(Math.abs(progress.previousAccuracy - 0.65) < 1e-10);
  delete games[0].accuracy;
  assert.equal(profileProgress(games, ['Player']).previousAccuracy, null);
});
