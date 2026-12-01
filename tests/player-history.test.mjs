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

function savedGame({ boundedIndex = -1, date = 1000 } = {}) {
  const chess = new Chess();
  chess.loadPgn(PGN);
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
    id: 'a'.repeat(64), date, name: 'Alice × Bob',
    data: { pgn: PGN, ply: 0 },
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
