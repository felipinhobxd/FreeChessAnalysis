import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { inspectMove } from '../dist/coach.js';

test('the Fernando game keeps the recorded reply separate from the analysed reply', () => {
  const chess = new Chess();
  chess.loadPgn('1. e4 e5 2. Nf3 Nf6 3. Nc3 Nc6 4. Bb5 Bb4 5. Bxc6 dxc6 6. a3 Bxc3 7. bxc3 Nxe4 8. d4 exd4 9. cxd4 *');
  const gamePath = chess.history({ verbose: true }).map(move => ({ move, parent: { fen: move.before } }));
  const decision = gamePath[14];
  const before = { type: 'cp', white: 2, value: 2, pv: ['d1e2','e4d6','e2e5'] };
  const after = { type: 'cp', white: -367, value: -367, pv: ['e4c3','d1d3'] };
  decision.coach = { before, after, best: 'd1e2', choices: [before] };
  decision.chanceLost = { kind: 'attack', reason: 'A atração apareceu depois na variante.' };
  const guide = inspectMove(Chess, decision, gamePath);
  assert.equal(guide.actual, '8. d4 exd4 9. cxd4');
  assert.equal(guide.reply, '8. d4 Nxc3 9. Qd3');
  assert.match(guide.recommended, /^8\. Qe2 Nd6 9\. Qxe5\+/);
  assert.match(guide.reason, /Qe2.*atração/);
  const severe = inspectMove(Chess, { ...decision, classification: 'blunder' });
  assert.match(severe.reason, /capturar um peão com Nxc3/);
  assert.equal(inspectMove(Chess, { ...decision }, gamePath).actual, '');
  assert.equal(inspectMove(Chess, { ...decision, coach: { ...decision.coach, after: { ...after, pv: ['a8a1'] } } }, gamePath).reply, '');
});
