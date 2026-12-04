const NS = 'http://www.w3.org/2000/svg';

const paths = {
  clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  calendar: 'M4 6h16v14H4zM8 4v4m8-4v4M4 10h16m-12 4h2m4 0h2',
  copy: 'M8 8h12v12H8zM16 4H4v12',
  batch: 'M7 4h13v13H7zM4 8v12h12m-6-9 2 2 5-5',
  workspace: 'M4 4h16v16H4zM4 12h16M12 4v16M5 5l6 6m2 2 6 6',
  inbox: 'M12 3v10m-4-4 4 4 4-4M4 12v7h16v-7',
  upload: 'M12 16V4m-4 4 4-4 4 4M4 15v5h16v-5',
  chart: 'M3.5 4v16h17M7 15l4-5 3 2 6-7',
  branch: 'M6 3v12m0-2c0-4 12-2 12-8V3m-3 3 3-3 3 3M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  board: 'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
  puzzle: 'M4 5h6c0-4 5-4 5 0h4v5c4 0 4 5 0 5v4h-6c1-4-5-4-4 0H4v-5c4 0 4-5 0-5z',
  archive: 'M3 4h18v5H3zm2 5v11h14V9m-10 4h6',
  list: 'M8 6h12M8 12h12M8 18h12M3.5 6h.2m-.2 6h.2m-.2 6h.2',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.2',
  forward: 'M4 12h15m-6-6 6 6-6 6',
  close: 'm6 6 12 12m0-12L6 18',
  heart: 'M12 20 4 12c-5-6 3-12 8-6 5-6 13 0 8 6z',
  player: 'M7.5 8a4.5 4.5 0 1 0 9 0 4.5 4.5 0 1 0-9 0M4 21a8 8 0 0 1 16 0z',
  first: 'M6 4v16m12-15-8 7 8 7z',
  prev: 'm15 5-7 7 7 7',
  play: 'm9 5 11 7-11 7z',
  pause: 'M8 5v14m8-14v14',
  next: 'm9 5 7 7-7 7',
  last: 'M18 4v16M6 5l8 7-8 7z',
  flip: 'M8 20V5m-4 4 4-4 4 4m4-5v15m-4-4 4 4 4-4',
  expand: 'M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5',
  contract: 'M4 9h5V4m11 5h-5V4m0 16v-5h5M9 20v-5H4',
  sound: 'M3 9v6h4l5 4V5L7 9zm13-1a6 6 0 0 1 0 8m2.5-11a10 10 0 0 1 0 14',
  mute: 'M3 9v6h4l5 4V5L7 9zm13 1 5 5m0-5-5 5',
  profile: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
  settings: 'M4 7h5m4 0h7M4 17h9m4 0h3M9 4v6m8 4v6',
  share: 'M13 5h6v6m0-6-9 9m6-1v6H5V8h6',
  layers: 'm12 3 9 5-9 5-9-5zm-8 9 8 4 8-4m-16 4 8 4 8-4',
  brilliant: 'M8 4v10m0 5v.1M16 4v10m0 5v.1',
  critical: 'm13 2-8 12h6l-1 8 9-12h-6z',
  best: 'M12 3l2.6 5.5 6 .8-4.4 4.3 1 6.1-5.2-2.9-5.2 2.9 1-6.1-4.4-4.3 6-.8L12 3Z',
  excellent: 'm3.5 12.5 4 4L16 7m-3.5 8 1.5 1.5L21 8',
  good: 'm5 12.5 4.2 4.2L19 7.2',
  inaccuracy: 'M7 6v8m0 5v.1M12 7a2.5 2.5 0 1 1 4 2c-1.4 1-1.5 2-1.5 4m0 6v.1',
  mistake: 'M8 8a4 4 0 0 1 8 0c0 3-4 3.5-4 6.5m0 4.5v.1',
  great: 'M12 4.5v9.5m0 4.5v.1',
  'chance-lost': 'M6 6l12 12M18 6 6 18',
  blunder: 'M4 7a2.5 2.5 0 1 1 4 2c-1.4 1-1.5 1.6-1.5 3m0 4v.1M13 7a2.5 2.5 0 1 1 4 2c-1.4 1-1.5 1.6-1.5 3m0 4v.1',
  theory: 'M12 6.5C9 4.7 6 4.4 3.5 5.3v12c3-1 5.9-.6 8.5 1.2 2.6-1.8 5.5-2.2 8.5-1.2v-12C18 4.4 15 4.7 12 6.5Zm0 0v12',
  mate: 'm3 7 5 4 4-6 4 6 5-4-2 10H5zm3 13h12',
};

export function icon(name) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', ['brilliant','good','excellent','inaccuracy','mistake','blunder','great','chance-lost'].includes(name) ? '2.35' : '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('ui-icon');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', paths[name]);
  if (['play','best','critical','player'].includes(name)) path.setAttribute('fill', 'currentColor');
  svg.append(path);
  return svg;
}

const SOUND_FILES = Object.freeze({
  move: 'move.mp3',
  capture: 'brick-take.mp3',
  check: 'hit.mp3',
  castle: 'brick-castle.mp3',
  promotion: 'snap.mp3',
  illegal: 'hit.mp3',
  start: 'snap.mp3',
  draw: 'snap.mp3',
  win: 'checkmate.mp3',
  enPassant: 'en-passant.mp3',
});

const SOUND_BASE = new URL('./sounds/sharechess/', import.meta.url);
const soundPlayers = new Map();
let outputVolume = 0.65;
let soundEnabled = true;
let activeSound;

function soundPlayer(name) {
  const file = SOUND_FILES[name];
  if (!file) return null;
  if (!soundPlayers.has(file)) {
    const player = new Audio(new URL(file, SOUND_BASE).href);
    player.preload = 'auto';
    player.volume = outputVolume;
    soundPlayers.set(file, player);
  }
  return soundPlayers.get(file);
}

function stopActiveSound() {
  if (!activeSound) return;
  activeSound.pause();
  activeSound = undefined;
}

export function setBoardVolume(volume) {
  outputVolume = Math.max(0, Math.min(1, Number(volume) || 0));
  if (!outputVolume) stopActiveSound();
  else if (activeSound) activeSound.volume = outputVolume;
}

export function unlockSound(enabled) {
  soundEnabled = Boolean(enabled);
  if (!soundEnabled) stopActiveSound();
}

export function boardSound(name, enabled, volume = 65) {
  if (!enabled || !soundEnabled) return;
  outputVolume = Math.max(0, Math.min(100, Number(volume) || 0)) / 100;
  if (!outputVolume) return;
  try {
    const player = soundPlayer(name);
    if (!player) return;
    stopActiveSound();
    player.volume = outputVolume;
    try { player.currentTime = 0; } catch { /* The browser will start from the beginning. */ }
    activeSound = player;
    player.play()?.catch(() => {});
  } catch { /* Audio is optional and must never interrupt a move. */ }
}

export function moveSound(step, result) {
  if (result === '1-0' || result === '0-1') return 'win';
  if (result === '1/2-1/2') return 'draw';
  if (step.san?.endsWith('#')) return 'win';
  if (step.flags?.includes('e')) return 'enPassant';
  if (step.flags?.includes('k') || step.flags?.includes('q')) return 'castle';
  if (step.promotion) return 'promotion';
  if (step.san?.endsWith('+')) return 'check';
  if (step.captured) return 'capture';
  return 'move';
}

export function clearMateCelebration(layer) {
  for (const particle of layer?.querySelectorAll?.('.mate-particle') ?? []) particle.remove();
}

export function mateCelebration(layer) {
  clearMateCelebration(layer);
  const colors = ['#b7ed80', '#f7cb76', '#f0f5cb', '#72d7c2'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  layer.hidden = false;
  if (reduced) return setTimeout(() => { layer.hidden = true; }, 1550);
  for (let index = 0; index < 24; index += 1) {
    const particle = document.createElement('i');
    const angle = index * Math.PI * 2 / 24;
    const reach = 12 + (index % 5) * 6;
    particle.className = 'mate-particle';
    particle.style.setProperty('--dx', Math.cos(angle) * reach + 'cqw');
    particle.style.setProperty('--dy', Math.sin(angle) * reach + 'cqw');
    particle.style.setProperty('--spin', (index % 2 ? -1 : 1) * (130 + index * 17) + 'deg');
    particle.style.background = colors[index % colors.length];
    layer.append(particle);
  }
  return setTimeout(() => {
    layer.hidden = true;
    clearMateCelebration(layer);
  }, 2400);
}
