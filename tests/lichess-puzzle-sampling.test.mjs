import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { parseCsvLine, normalizeLichessPuzzle, createPuzzleSampler } from '../dist/lichess-puzzle-sampling.js';

test('CSV parsing preserves quoted commas and escaped quotes', () => {
  assert.deepEqual(parseCsvLine('id,"a,b","say ""hi""",last'), ['id', 'a,b', 'say "hi"', 'last']);
  assert.throws(() => parseCsvLine('id,"unfinished'));
});

test('Lichess puzzle normalization plays the recorded opponent move before solver line', () => {
  const row = {
    PuzzleId: 'fixture123', FEN: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    Moves: 'e2e4 d7d5 e4d5 d8d5', Rating: '1200', Popularity: '95', NbPlays: '2000',
    Themes: 'fork middlegame',
  };
  const puzzle = normalizeLichessPuzzle(row, Chess);
  assert.ok(puzzle);
  assert.equal(puzzle.theme, 'fork');
  assert.equal(puzzle.playedUci, 'e2e4');
  assert.equal(puzzle.solverFen, new Chess('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1').fen());
  assert.deepEqual(puzzle.solutionUci, ['d7d5', 'e4d5', 'd8d5']);
});

test('normalization rejects illegal move sequences and low-quality rows', () => {
  const row = {
    PuzzleId: 'fixture123', FEN: new Chess().fen(), Moves: 'e2e5 d7d5',
    Rating: '1200', Popularity: '95', NbPlays: '2000', Themes: 'fork',
  };
  assert.equal(normalizeLichessPuzzle(row, Chess), null);
  assert.equal(normalizeLichessPuzzle({ ...row, Moves: 'e2e4 d7d5', Popularity: '20' }, Chess), null);
});

test('per-theme sampling is deterministic, bounded and reports the underlying population', () => {
  const sampler = createPuzzleSampler({ perTheme: 2, seed: 42 });
  const base = {
    FEN: new Chess().fen(), Rating: '1400', Popularity: '90', NbPlays: '5000',
  };
  for (let index = 0; index < 10; index++) {
    sampler.add({ ...base, PuzzleId: 'fork' + index, Moves: 'e2e4 d7d5 e4d5 d8d5', Themes: 'fork' }, Chess);
  }
  for (let index = 0; index < 4; index++) {
    sampler.add({ ...base, PuzzleId: 'pin' + index, Moves: 'e2e4 d7d5 e4d5 d8d5', Themes: 'pin' }, Chess);
  }
  const report = sampler.report();
  assert.equal(report.puzzles.length, 4);
  assert.equal(report.availableByTheme.fork, 10);
  assert.equal(report.availableByTheme.pin, 4);
  assert.equal(new Set(report.puzzles.map(puzzle => puzzle.id)).size, 4);
  const second = createPuzzleSampler({ perTheme: 2, seed: 42 });
  for (let index = 0; index < 10; index++) {
    second.add({ ...base, PuzzleId: 'fork' + index, Moves: 'e2e4 d7d5 e4d5 d8d5', Themes: 'fork' }, Chess);
  }
  assert.deepEqual(second.report().puzzles.map(puzzle => puzzle.id), report.puzzles.filter(p => p.theme === 'fork').map(p => p.id));
});
