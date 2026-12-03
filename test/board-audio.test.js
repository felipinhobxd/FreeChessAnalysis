import test from 'node:test';
import assert from 'node:assert/strict';
import { moveSound, unlockSound, setBoardVolume, boardSound } from '../dist/board-ui.js';

test('selects one effect for each board event, with mate taking precedence', () => {
  for (const [move, sound] of [
    [{ san: 'e4' }, 'move'],
    [{ san: 'exd5', captured: 'p' }, 'capture'],
    [{ san: 'O-O', flags: 'k' }, 'castle'],
    [{ san: 'e8=Q+', promotion: 'q' }, 'promotion'],
    [{ san: 'Bb5+' }, 'check'],
    [{ san: 'Qxf7#', captured: 'p' }, 'win'],
    [{ san: 'exd6', flags: 'e' }, 'enPassant'],
  ]) assert.equal(moveSound(move), sound);
});

test('audio is reused, shares a volume, and stops immediately when muted', () => {
  const players = [];
  class Player {
    constructor(url) { this.url = url; this.plays = 0; this.pauses = 0; players.push(this); }
    play() { this.plays++; return Promise.resolve(); }
    pause() { this.pauses++; }
  }
  const oldAudio = globalThis.Audio;
  globalThis.Audio = Player;
  try {
    unlockSound(true);
    boardSound('move', true, 65);
    boardSound('capture', true, 40);
    assert.equal(players[0].pauses, 1);
    assert.equal(players[1].volume, 0.4);
    boardSound('move', true, 25);
    assert.equal(players.length, 2);
    assert.equal(players[0].plays, 2);
    assert.equal(players[0].currentTime, 0);
    setBoardVolume(0);
    assert.equal(players[0].pauses, 2);
    unlockSound(false);
    boardSound('check', true, 65);
    assert.equal(players.length, 2);
  } finally {
    unlockSound(false);
    if (oldAudio === undefined) delete globalThis.Audio;
    else globalThis.Audio = oldAudio;
  }
});
