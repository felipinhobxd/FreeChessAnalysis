import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { summarizePlayerHistory, summarizeCurrentReview } from '../dist/player-history.js';

const PGN = `[Event "History fixture"]
[Date "2026.11.20"]
[White "Alice"]
[Black "Bob"]
[Result "1-0"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1-0`;

const BLACK_LAST_MOVES = ['Bc5', 'Nf6', 'd6', 'a6', 'h6', 'g6', 'b6', 'Be7', 'f6', 'f5', 'd5'];

function savedGame({ boundedIndex = -1, date = 1000, id = 'a'.repeat(64), timeControl = null, variant = 0, withClock = true } = {}) {
  let pgn = PGN.replace('Bc5 1-0', BLACK_LAST_MOVES[variant] + ' 1-0');
  if (timeControl) pgn = pgn.replace('[Result "1-0"]', '[Result "1-0"]\n[TimeControl "' + timeControl + '"]');
  if (timeControl && withClock) {
    pgn = pgn.replace('e4 e5 2. Nf3 Nc6 3. Bc4', 'e4 {[%emt 0:00:11]} e5 2. Nf3 {[%emt 0:00:03]} Nc6 3. Bc4 {[%emt 0:00:07]}');
  }
  const scores = [500, -500, -500, 500, 500, -500, -500];
  const positions = scores.map((white, index) => ({
    lines: [{
      type: 'cp', value: white, white, depth: 14,
      ...(index === boundedIndex ? { bound: 'lowerbound' } : {}),
      pv: ['e2e4'],
    }],
    best: 'a2a3',
  }));
  return {
    id, date, name: 'Alice × Bob',
    data: { pgn, ply: 0 },
    analysis: { version: 2, scoreBoundsVersion: 1, depth: 14, positions },
  };
}

test('history groups saved reviewed games by player and month without mixing the sides', () => {
  const result = summarizePlayerHistory([savedGame()], Chess);
  assert.equal(result.eligibleGames, 1);
  assert.equal(result.skippedGames, 0);
  const alice = result.players.find(player => player.name === 'Alice');
  const bob = result.players.find(player => player.name === 'Bob');
  assert.ok(alice);
  assert.ok(bob);
  assert.equal(alice.games, 1);
  assert.equal(bob.games, 1);
  assert.equal(alice.decisions, 3);
  assert.equal(alice.errors, 2);
  assert.equal(bob.decisions, 3);
  assert.equal(bob.errors, 0);
  assert.deepEqual(alice.months.map(item => item.month), ['2026-11']);
});

test('history abstains on bounded engine evaluations instead of inventing a result', () => {
  const result = summarizePlayerHistory([savedGame({ boundedIndex: 0 })], Chess);
  const alice = result.players.find(player => player.name === 'Alice');
  assert.ok(alice.unscored >= 1);
  assert.equal(alice.decisions, 2);
  assert.equal(alice.errors, 1);
});

test('history marks small samples as insufficient evidence', () => {
  const result = summarizePlayerHistory([savedGame()], Chess);
  assert.equal(result.enoughEvidence, false);
  assert.equal(result.players[0].games, 1);
});


test('cross-game profile flags only tactical motifs repeated across different games', () => {
  const records = Array.from({ length: 11 }, (_, index) => savedGame({
    id: index.toString(16).padStart(64, '0'),
    date: 1000 + index * 1000,
    variant: index,
  }));
  const result = summarizePlayerHistory(records, Chess, {
    missedOpportunityFn: (_ChessClass, _before, node) =>
      node.move.color === 'w' ? { kind: 'attack', motif: 'fork', reason: 'fixture' } : null,
  });
  const alice = result.players.find(player => player.name === 'Alice');
  const bob = result.players.find(player => player.name === 'Bob');
  assert.equal(alice.games, 11);
  assert.equal(alice.decisions, 33);
  assert.equal(alice.patterns[0].key, 'fork');
  assert.equal(alice.patterns[0].label, 'Garfo');
  assert.equal(alice.patterns[0].count, 33);
  assert.equal(alice.patterns[0].games, 11);
  assert.equal(alice.patterns[0].confidence, 'strong');
  assert.equal(new Set(alice.patterns[0].examples.map(example => example.recordId)).size, 3);
  assert.equal(bob.patterns.length, 0);
});

test('clock comparison stays separated by supported time control and requires broad coverage', () => {
  const records = Array.from({ length: 11 }, (_, index) => savedGame({
    id: index.toString(16).padStart(64, '0'),
    date: 1000 + index * 1000,
    timeControl: index === 10 ? '180+2' : '300+5',
    variant: index,
  }));
  const result = summarizePlayerHistory(records, Chess, { missedOpportunityFn: () => null });
  const alice = result.players.find(player => player.name === 'Alice');
  assert.equal(alice.timing.length, 2);
  assert.equal(alice.timing[0].timeControl, '300+5');
  assert.equal(alice.timing[0].games, 10);
  assert.equal(alice.timing[0].errorCount, 20);
  assert.equal(alice.timing[0].otherCount, 10);
  assert.equal(alice.timing[0].enoughEvidence, true);
  assert.equal(alice.timing[0].errorMedian, 9);
  assert.equal(alice.timing[0].otherMedian, 3);
  assert.equal(alice.timing[1].timeControl, '180+2');
  assert.equal(alice.timing[1].enoughEvidence, false);
});

test('historical patterns remain hidden when the player has too few games', () => {
  const result = summarizePlayerHistory([savedGame()], Chess, {
    missedOpportunityFn: () => ({ kind: 'attack', motif: 'fork' }),
  });
  const alice = result.players.find(player => player.name === 'Alice');
  assert.equal(alice.patterns.length, 0);
});

test('current review snapshots use only evaluated non-forced moves', () => {
  const board = new Chess();
  const first = board.move('e4');
  const second = board.move('e5');
  const path = [
    { fen: new Chess().fen() },
    { move: first, parent: { fen: new Chess().fen() }, coach: { best: 'e2e4' }, classification: 'best' },
    { move: second, parent: { fen: first.after }, coach: { best: 'e7e5' }, classification: 'blunder', forced: true },
  ];
  const snapshot = summarizeCurrentReview(path);
  assert.equal(snapshot.version, 1);
  assert.equal(snapshot.sides.w.decisions, 1);
  assert.equal(snapshot.sides.w.bestMoves, 1);
  assert.equal(snapshot.sides.b.decisions, 0);
  assert.equal(snapshot.sides.b.forced, 1);
});

test('copies with different archive IDs and PGN tags contribute one game', () => {
  const game = savedGame({ timeControl: '300+5' });
  const copies = Array.from({ length: 12 }, (_, index) => ({
    ...game,
    id: index.toString(16).padStart(64, '0'),
    data: { ...game.data, pgn: game.data.pgn.replace('[Event "History fixture"]', '[Event "Copy ' + index + '"]') },
  }));
  const result = summarizePlayerHistory(copies, Chess, {
    missedOpportunityFn: () => ({ kind: 'attack', motif: 'fork' }),
  });
  const alice = result.players.find(player => player.name === 'Alice');
  assert.equal(result.eligibleGames, 1);
  assert.equal(result.skippedGames, 11);
  assert.equal(alice.games, 1);
  assert.equal(alice.timing[0].games, 1);
  assert.deepEqual(alice.patterns, []);
});

test('legacy summary counts alone do not establish recurring tactical evidence', () => {
  const records = Array.from({ length: 11 }, (_, variant) => {
    const record = savedGame({ variant });
    record.metrics = { version: 1, sides: { w: { decisions: 3, patterns: { fork: 3 } } } };
    return record;
  });
  const result = summarizePlayerHistory(records, Chess, { missedOpportunityFn: () => null });
  const alice = result.players.find(player => player.name === 'Alice');
  assert.equal(alice.decisions, 33);
  assert.deepEqual(alice.patterns, []);
});

test('unmeasured games do not count as sources of time observations', () => {
  const records = Array.from({ length: 4 }, (_, variant) =>
    savedGame({ variant, timeControl: '300+5', withClock: variant === 0 }));
  const result = summarizePlayerHistory(records, Chess, { missedOpportunityFn: () => null });
  const [timing] = result.players.find(player => player.name === 'Alice').timing;
  assert.equal(timing.games, 1);
  assert.equal(timing.timedErrorGames, 1);
  assert.equal(timing.timedOtherGames, 1);
  assert.equal(timing.errorDecisions, 8);
  assert.equal(timing.otherDecisions, 4);
  assert.equal(timing.enoughEvidence, false);
});

test('matching player names on both sides do not create ambiguous history', () => {
  const record = savedGame();
  record.data.pgn = record.data.pgn.replace('[Black "Bob"]', '[Black "alice"]');
  const result = summarizePlayerHistory([record], Chess);
  assert.deepEqual(result.players, []);
  assert.equal(result.skippedGames, 1);
});
