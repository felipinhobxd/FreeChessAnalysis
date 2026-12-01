import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { exploreSavedOpenings } from '../dist/opening-explorer.js';

const identifyOpening = moves => moves.length >= 2
  ? { name: 'Italian Game', eco: 'C50', matchedPlies: 2 }
  : null;

function pgnFor(result, moves) {
  const chess = new Chess();
  chess.setHeader('White', 'Alice');
  chess.setHeader('Black', 'Bob');
  chess.setHeader('Result', result);
  for (const san of moves) assert.ok(chess.move(san), san);
  return chess.pgn();
}

test('opening explorer aggregates only saved PGNs and reports outcomes and common continuations', () => {
  const records = [
    { data: { pgn: pgnFor('1-0', ['e4', 'e5', 'Nf3', 'Nc6']) } },
    { data: { pgn: pgnFor('0-1', ['e4', 'e5', 'Bc4', 'Bc5']) } },
    { data: { pgn: pgnFor('1/2-1/2', ['e4', 'e5', 'Nf3', 'Nc6']) } },
  ];
  const result = exploreSavedOpenings(records, Chess, identifyOpening);
  assert.equal(result.analyzedGames, 3);
  assert.equal(result.openings.length, 1);
  const opening = result.openings[0];
  assert.equal(opening.name, 'Italian Game');
  assert.equal(opening.eco, 'C50');
  assert.equal(opening.games, 3);
  assert.equal(opening.scoredGames, 3);
  assert.equal(opening.whiteWins, 1);
  assert.equal(opening.blackWins, 1);
  assert.equal(opening.draws, 1);
  assert.equal(opening.whiteScorePercent, 50);
  assert.equal(opening.blackScorePercent, 50);
  assert.deepEqual(opening.replies.map(reply => reply.san), ['Nf3', 'Bc4']);
});

test('opening explorer does not invent an opening for unmatched or empty games', () => {
  const unmatched = pgnFor('1-0', ['a3', 'a6', 'h3']);
  const result = exploreSavedOpenings([{ data: { pgn: unmatched } }, { data: { fen: new Chess().fen() } }], Chess, () => null);
  assert.equal(result.analyzedGames, 0);
  assert.equal(result.unidentifiedGames, 1);
  assert.deepEqual(result.openings, []);
});

test('opening explorer does not treat unfinished games as scored results', () => {
  const record = { data: { pgn: pgnFor('*', ['e4', 'e5', 'Nf3']) } };
  const result = exploreSavedOpenings([record], Chess, identifyOpening);
  assert.equal(result.openings[0].games, 1);
  assert.equal(result.openings[0].scoredGames, 0);
  assert.equal(result.openings[0].whiteScorePercent, null);
});
