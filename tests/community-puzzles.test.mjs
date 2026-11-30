import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import {
  applyCommunityPuzzleMove,
  communityPuzzleSolutionSan,
  createCommunityPuzzleState,
  normalizeCommunityPuzzle,
} from '../dist/community-puzzles.js';

const daily = {
  game: {
    id: 'FyCFwzjd',
    pgn: 'must-not-be-used',
    players: [{ name: 'private-white' }, { name: 'private-black' }],
  },
  puzzle: {
    id: 'm5n0s',
    rating: 1957,
    plays: 85080,
    solution: ['g1h2', 'f6g4', 'd1g4', 'c8g4', 'g5d8'],
    themes: ['opening', 'advantage', 'long', 'hangingPiece'],
    fen: 'r1bqr1k1/pp3ppp/2p2n2/3p2B1/8/2P1P3/PP1N1PPb/1BRQ1RK1 w - - 0 1',
    lastMove: 'e5h2',
    initialPly: 23,
  },
};

function freshPuzzle() {
  return createCommunityPuzzleState(normalizeCommunityPuzzle(daily, Chess), Chess);
}

function freshWrongMovePuzzle() {
  return createCommunityPuzzleState(normalizeCommunityPuzzle({
    puzzle: {
      id: 'wrong1', rating: 1500, plays: 0, solution: ['e2e4', 'e7e5', 'd2d4'],
      themes: ['opening'], fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      lastMove: '',
    },
  }, Chess), Chess);
}

test('normalizes a public Lichess puzzle and excludes the source game/player data', () => {
  const puzzle = normalizeCommunityPuzzle(daily, Chess);
  assert.equal(puzzle.id, 'm5n0s');
  assert.equal(puzzle.rating, 1957);
  assert.equal(puzzle.solverColor, 'w');
  assert.equal(puzzle.lastMove.from, 'e5');
  assert.deepEqual(puzzle.solution, daily.puzzle.solution);
  assert.deepEqual(puzzle.themes, daily.puzzle.themes);
  assert.equal('game' in puzzle, false);
  assert.equal('players' in puzzle, false);
  assert.equal('pgn' in puzzle, false);
});

test('rejects malformed IDs, FEN positions, and illegal solution lines', () => {
  assert.throws(() => normalizeCommunityPuzzle({ ...daily, puzzle: { ...daily.puzzle, id: 'bad id' } }, Chess), /ID/i);
  assert.throws(() => normalizeCommunityPuzzle({ ...daily, puzzle: { ...daily.puzzle, fen: 'not-a-fen' } }, Chess), /position/i);
  assert.throws(() => normalizeCommunityPuzzle({ ...daily, puzzle: { ...daily.puzzle, solution: ['a1a8'] } }, Chess), /illegal/i);
});

test('accepts the complete multi-move solution and plays opponent replies automatically', () => {
  const puzzle = freshPuzzle();
  const first = applyCommunityPuzzleMove(puzzle, 'g1h2', Chess);
  assert.equal(first.kind, 'correct');
  assert.equal(first.moves.length, 2);
  assert.equal(puzzle.status, 'active');
  assert.equal(puzzle.solutionIndex, 2);
  const position = new Chess(puzzle.position.fen);
  assert.equal(position.turn(), 'w');
  assert.equal(position.get('h2')?.type, 'k');
  assert.equal(position.get('g4')?.type, 'n');

  const second = applyCommunityPuzzleMove(puzzle, 'd1g4', Chess);
  assert.equal(second.kind, 'correct');
  assert.equal(second.moves.length, 2);
  assert.equal(puzzle.solutionIndex, 4);
  assert.equal(puzzle.status, 'active');

  const third = applyCommunityPuzzleMove(puzzle, 'g5d8', Chess);
  assert.equal(third.kind, 'correct');
  assert.equal(third.solved, true);
  assert.equal(puzzle.status, 'solved');
  assert.equal(puzzle.lives, 3);
});

test('wrong legal moves cost one life without changing the puzzle position', () => {
  const puzzle = freshWrongMovePuzzle();
  const initialFen = puzzle.position.fen;
  const first = applyCommunityPuzzleMove(puzzle, 'a2a3', Chess);
  assert.equal(first.kind, 'wrong');
  assert.equal(puzzle.lives, 2);
  assert.equal(puzzle.position.fen, initialFen);
  assert.equal(puzzle.wrongSquare, 'a3');
  applyCommunityPuzzleMove(puzzle, 'a2a3', Chess);
  applyCommunityPuzzleMove(puzzle, 'a2a3', Chess);
  assert.equal(puzzle.lives, 0);
  assert.equal(puzzle.status, 'failed');
});

test('provides a SAN solution line for review after a puzzle ends', () => {
  const puzzle = freshPuzzle();
  assert.equal(communityPuzzleSolutionSan(puzzle, Chess), 'Kxh2 Ng4+ Qxg4 Bxg4 Bxd8');
});

test('ignores an illegal move without consuming a life', () => {
  const puzzle = freshPuzzle();
  const result = applyCommunityPuzzleMove(puzzle, 'a1a8', Chess);
  assert.equal(result.kind, 'illegal');
  assert.equal(puzzle.lives, 3);
  assert.equal(puzzle.status, 'active');
});
