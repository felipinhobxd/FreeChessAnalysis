import test from 'node:test';
import assert from 'node:assert/strict';
import { decideCollectionContinuation } from '../tools/collection-automation.mjs';

const defaults = {
  currentGames: 12000,
  previousGames: 10000,
  currentPlayers: 2400,
  previousPlayers: 2150,
  previousState: { completedRuns: 4, consecutiveNoProgressRuns: 1 },
};

test('continues when a batch adds games and accounts below all limits', () => {
  const result = decideCollectionContinuation(defaults);
  assert.equal(result.shouldContinue, true);
  assert.equal(result.completedRuns, 5);
  assert.equal(result.consecutiveNoProgressRuns, 0);
  assert.equal(result.addedGames, 2000);
  assert.equal(result.addedPlayers, 250);
});

test('stops as soon as the unique-game target is reached', () => {
  const result = decideCollectionContinuation({ ...defaults, currentGames: 500000 });
  assert.equal(result.shouldContinue, false);
  assert.equal(result.stopReason, 'target_reached');
});

test('stops when the configured player seed limit is reached', () => {
  const result = decideCollectionContinuation({ ...defaults, currentPlayers: 100000 });
  assert.equal(result.shouldContinue, false);
  assert.equal(result.stopReason, 'player_limit_reached');
});

test('stops only after the configured consecutive no-progress limit', () => {
  const result = decideCollectionContinuation({
    ...defaults,
    currentGames: defaults.previousGames,
    currentPlayers: defaults.previousPlayers,
    previousState: { completedRuns: 4, consecutiveNoProgressRuns: 2 },
    maxNoProgressRuns: 3,
  });
  assert.equal(result.shouldContinue, false);
  assert.equal(result.stopReason, 'no_progress');
  assert.equal(result.consecutiveNoProgressRuns, 3);
});

test('scanning new accounts counts as progress even when no games qualify', () => {
  const result = decideCollectionContinuation({
    ...defaults,
    currentGames: defaults.previousGames,
    currentPlayers: defaults.previousPlayers + 250,
    previousState: { completedRuns: 4, consecutiveNoProgressRuns: 2 },
  });
  assert.equal(result.shouldContinue, true);
  assert.equal(result.consecutiveNoProgressRuns, 0);
});

test('stops at the automatic batch safety cap', () => {
  const result = decideCollectionContinuation({
    ...defaults,
    previousState: { completedRuns: 499, consecutiveNoProgressRuns: 0 },
    maxAutoRuns: 500,
  });
  assert.equal(result.shouldContinue, false);
  assert.equal(result.stopReason, 'max_runs_reached');
});

test('respects the manual pause switch', () => {
  const result = decideCollectionContinuation({ ...defaults, autoContinue: false });
  assert.equal(result.shouldContinue, false);
  assert.equal(result.stopReason, 'auto_continue_disabled');
});

test('normalizes zero and excessive safety limits', () => {
  const result = decideCollectionContinuation({
    ...defaults,
    maxAutoRuns: 100000,
    maxNoProgressRuns: 100,
  });
  assert.equal(result.maxAutoRuns, 1000);
  assert.equal(result.maxNoProgressRuns, 10);
});
