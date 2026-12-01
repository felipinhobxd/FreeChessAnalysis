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

function savedGame({ boundedIndex = -1, date = 1000, id = 'a'.repeat(64), timeControl = null } = {}) {
  const pgn = timeControl
    ? PGN.replace('[Result "1-0"]', '[Result "1-0"]\\n[TimeControl "' + timeControl + '"]')
    : PGN;
  const chess = new Chess();
  chess.loadPgn(pgn);
  const moves = chess.history({ verbose: true });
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
  assert.equal(alice.patterns[0].count, 22);
  assert.equal(alice.patterns[0].games, 11);
  assert.equal(alice.patterns[0].confidence, 'strong');
  assert.equal(alice.patterns[0].examples.length, 3);
  assert.equal(bob.patterns.length, 0);
});

test('clock comparison stays separated by supported time control and requires broad coverage', () => {
  const records = Array.from({ length: 11 }, (_, index) => savedGame({
    id: index.toString(16).padStart(64, '0'),
    date: 1000 + index * 1000,
    timeControl: '300+5',
  }));
  const result = summarizePlayerHistory(records, Chess, {
    missedOpportunityFn: () => null,
    moveTimingFn: moves => moves.map((_, index) => ({ seconds: 5 + index, source: 'emt' })),
  });
  const alice = result.players.find(player => player.name === 'Alice');
  assert.equal(alice.timing.length, 1);
  assert.equal(alice.timing[0].timeControl, '300+5');
  assert.equal(alice.timing[0].games, 11);
  assert.equal(alice.timing[0].errorCount, 22);
  assert.equal(alice.timing[0].otherCount, 11);
  assert.equal(alice.timing[0].enoughEvidence, true);
  assert.ok(alice.timing[0].errorMedian > 0);
  assert.ok(alice.timing[0].otherMedian > 0);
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
