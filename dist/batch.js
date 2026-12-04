import { batchLimit, splitBatchPgn } from './batch-pgn.js';
import { loadMemberArchive, memberGameKey, formatChessComTimeControl } from './member-archive.js';
import { readRailProfile } from './account-rail.js';
import { listStudies } from './study-storage.js';
import { icon } from './board-ui.js';
import { initLanguage, translate } from './i18n.js';

initLanguage();
const get = id => document.getElementById(id);
const form = get('batch-form');
const slots = get('batch-slots');
const jobs = get('batch-jobs');
const status = get('batch-status');
const submit = get('batch-submit');
const running = new Map();
const idleFrames = new Map();
const maxSlots = globalThis.MoveByMoveAndroid ? 1 : batchLimit;
let pending = [];
let concurrency = 1;
let busy = false;
let total = 0;
let finished = 0;
let succeeded = 0;
for (let i = 1; i <= maxSlots; i++) slots.add(new Option(String(i), String(i)));
slots.add(new Option('Automático', 'auto'), 0);
slots.value = 'auto';
const account = get('batch-account');
const accountStatus = get('batch-account-status');
const picker = get('batch-picker');
const pickerStatus = get('batch-picker-status');
const selection = get('batch-selection');
const more = get('batch-more');
const picked = new Map();
let archive = [];
let visible = 0;
let request;
const recentlyReviewed = new Set();
async function reviewedKeys() {
  const saved = await listStudies().catch(() => []);
  return new Set([...recentlyReviewed, ...saved.filter(record =>
    record.data?.pgn && Array.isArray(record.analysis?.positions) && record.analysis.positions.length > 1
  ).map(memberGameKey)]);
}
const date = new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'medium' });
try {
  const linked = JSON.parse(localStorage.getItem('move-by-move/chess-profile'));
  account.value = (linked?.platform === 'chesscom' ? linked.username : readRailProfile()?.name) || '';
} catch { /* The username can also be entered manually. */ }

function showSelection() {
  accountStatus.textContent = picked.size + ' / ' + batchLimit + ' partidas selecionadas';
  pickerStatus.textContent = accountStatus.textContent;
  for (const box of selection.querySelectorAll('input')) box.disabled = !box.checked && picked.size >= batchLimit;
}

function showMore() {
  for (const game of archive.slice(visible, visible + 20)) {
    const row = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    const key = memberGameKey(game);
    box.checked = picked.has(key);
    box.onchange = () => {
      if (box.checked) picked.set(key, game);
      else picked.delete(key);
      showSelection();
    };
    row.className = 'batch-game-row';
    const pace = document.createElement('span');
    pace.className = 'picker-pace';
    pace.dataset.pace = game.timeClass;
    pace.append(icon(({ blitz: 'critical', bullet: 'forward', daily: 'calendar' })[game.timeClass] || 'clock'));
    const control = document.createElement('small');
    control.textContent = formatChessComTimeControl(game.timeControl, document.documentElement.lang);
    pace.append(control);
    const players = document.createElement('span');
    players.className = 'picker-players';
    for (const [color, name, rating] of [['white', game.white, game.whiteRating], ['black', game.black, game.blackRating]]) {
      const line = document.createElement('span');
      line.className = 'picker-player';
      const marker = document.createElement('span');
      marker.className = 'picker-color ' + color;
      marker.setAttribute('aria-label', translate(color === 'white' ? 'Brancas' : 'Pretas'));
      const label = document.createElement('strong');
      label.textContent = name;
      const rank = document.createElement('small');
      rank.textContent = Number.isFinite(rating) ? rating : '';
      line.append(marker, label, rank);
      players.append(line);
    }
    const played = document.createElement('small');
    played.className = 'picker-date';
    played.textContent = Number.isFinite(game.date) ? date.format(game.date) : '';
    const result = document.createElement('small');
    result.className = 'picker-result';
    const won = game.result === (game.data.side === 'w' ? '1-0' : '0-1');
    const draw = game.result === '1/2-1/2';
    result.dataset.outcome = !game.result ? 'unknown' : won ? 'win' : draw ? 'draw' : 'loss';
    result.textContent = !game.result ? '—' : won ? '+' : draw ? '=' : '−';
    result.setAttribute('aria-label', game.result || '—');
    row.append(box, pace, players, played, result);
    selection.append(row);
    visible++;
  }
  selection.hidden = !visible;
  more.hidden = visible >= archive.length;
}

more.onclick = () => { showMore(); showSelection(); };
get('batch-fetch').onclick = async () => {
  const username = account.value.trim();
  if (!/^[A-Za-z0-9_-]{1,30}$/.test(username)) {
    accountStatus.textContent = 'Informe um usuário válido do Chess.com.';
    return;
  }
  request?.abort();
  const fetchRequest = new AbortController();
  request = fetchRequest;
  archive = [];
  visible = 0;
  picked.clear();
  selection.replaceChildren();
  selection.hidden = more.hidden = true;
  get('batch-picker-user').textContent = username;
  pickerStatus.textContent = translate('Buscando partidas públicas…');
  accountStatus.textContent = '';
  picker.showModal();
  const seen = await reviewedKeys();
  try {
    await loadMemberArchive(username, month => {
      if (fetchRequest.signal.aborted) return;
      for (const game of month.sort((a, b) => b.date - a.date)) {
        const key = memberGameKey(game);
        if (seen.has(key) || recentlyReviewed.has(key)) continue;
        seen.add(key);
        archive.push(game);
      }
      if (!visible) showMore();
      more.hidden = visible >= archive.length;
      if (visible) showSelection();
    }, fetchRequest.signal);
    if (!fetchRequest.signal.aborted && !visible) pickerStatus.textContent = translate('Nenhuma partida nova para revisar.');
  } catch (error) {
    if (!fetchRequest.signal.aborted) pickerStatus.textContent = error.message === '404'
      ? 'Usuário não encontrado.' : 'Não foi possível carregar todo o histórico.';
  }
};
account.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    get('batch-fetch').click();
  }
});

function addJob(game, index) {
  const { pgn, side } = game.data;
  const row = document.createElement('li');
  const name = document.createElement('strong');
  const player = tag => pgn.match(new RegExp('^\\[' + tag + ' "([^"]+)"\\]', 'm'))?.[1];
  name.textContent = game.name || [player('White'), player('Black')].filter(Boolean).join(' × ') || 'Partida ' + (index + 1);
  const state = document.createElement('span');
  state.textContent = 'Aguardando';
  const progress = document.createElement('progress');
  progress.setAttribute('aria-label', name.textContent);
  progress.value = 0;
  progress.max = 1;
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'mini';
  cancel.textContent = 'Cancelar';
  const priority = document.createElement('button');
  priority.type = 'button';
  priority.className = 'mini';
  priority.textContent = translate('Priorizar partida');
  const job = { pgn, side, row, state, progress, cancel, priority, key: memberGameKey(game) };
  priority.onclick = () => {
    if (!pending.includes(job)) return;
    pending = [job, ...pending.filter(item => item !== job)];
    for (const queued of pending) {
      const first = queued === job;
      queued.priority.setAttribute('aria-pressed', String(first));
      queued.state.textContent = translate(first ? 'Próxima da fila' : 'Aguardando');
    }
    pump();
  };
  cancel.onclick = () => {
    pending = pending.filter(item => item !== job);
    finish(job, 'Cancelada');
  };
  const controls = document.createElement('div');
  controls.className = 'batch-job-controls';
  controls.append(priority, cancel);
  row.append(name, state, progress, controls);
  jobs.append(row);
  return job;
}

function finish(job, label, id) {
  const frame = job.frame;
  if (frame) {
    running.delete(job.source);
    if (id && pending.length) idleFrames.set(job.slot, frame);
    else frame.remove();
  }
  clearTimeout(job.startup);
  job.state.textContent = label;
  job.cancel.remove();
  job.priority.remove();
  if (id) {
    const open = document.createElement('a');
    open.href = '/analysis?study=' + encodeURIComponent(id);
    open.textContent = 'Abrir revisão';
    open.target = '_blank';
    open.rel = 'noopener';
    job.row.querySelector('.batch-job-controls').append(open);
    job.progress.value = job.progress.max;
    recentlyReviewed.add(job.key);
    if (archive.some(game => memberGameKey(game) === job.key)) {
      const shown = visible;
      archive = archive.filter(game => memberGameKey(game) !== job.key);
      picked.delete(job.key);
      selection.replaceChildren();
      visible = 0;
      do { showMore(); } while (visible < shown && visible < archive.length);
      showSelection();
    }
    succeeded++;
  } else job.progress.hidden = true;
  finished++;
  status.textContent = succeeded + '/' + total + ' · ' + (finished === total ? 'Fila encerrada' : 'Revisões concluídas');
  pump();
}

function pump() {
  while (pending.length && running.size < concurrency) {
    const job = pending.shift();
    job.priority.remove();
    const occupied = new Set([...running.values()].map(active => active.slot));
    job.slot = Array.from({length: concurrency}, (_, index) => index).find(index => !occupied.has(index));
    const reused = idleFrames.get(job.slot);
    idleFrames.delete(job.slot);
    const frame = reused ?? document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'Stockfish';
    if (!reused) frame.src = '/batch-worker';
    job.frame = frame;
    job.state.textContent = 'Iniciando motor';
    if (!reused) document.body.append(frame);
    job.source = frame.contentWindow;
    running.set(job.source, job);
    if (reused) startJob(job);
    else job.startup = setTimeout(() => finish(job, 'Falha ao iniciar'), 30000);
  }
  if (!running.size && !pending.length) {
    for (const frame of idleFrames.values()) frame.remove();
    idleFrames.clear();
    busy = false;
    submit.disabled = false;
  }
}

function startJob(job) {
  clearTimeout(job.startup);
  job.state.textContent = 'Revisando';
  job.source.postMessage({ type: 'review-pgn', pgn: job.pgn, side: job.side, slot: job.slot, slots: concurrency }, location.origin);
}

addEventListener('message', event => {
  if (event.origin !== location.origin || !event.data?.batchReview) return;
  const job = running.get(event.source);
  if (!job) return;
  const msg = event.data;
  if (msg.type === 'ready') {
    startJob(job);
  } else if (msg.type === 'progress') {
    job.progress.max = Math.max(job.progress.max, msg.total);
    job.progress.value = msg.done;
  } else if (msg.type === 'done' && /^[a-f0-9]{64}$/.test(msg.id)) finish(job, 'Concluída', msg.id);
  else if (msg.type === 'error') finish(job, 'Falha na revisão');
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  busy = submit.disabled = true;
  try {
    const selected = [...picked.values()];
    const files = [...get('batch-files').files];
    const input = get('batch-input').value;
    if (input.length + files.reduce((sum, file) => sum + file.size, 0) > 2_000_000) {
      throw new Error('O lote pode ter até 2 MB de PGN.');
    }
    const inputs = [input, ...await Promise.all(files.map(file => file.text()))];
    const games = [...new Map([...inputs.flatMap(splitBatchPgn).map(pgn => ({ data: { pgn } })), ...selected]
      .map(game => [memberGameKey(game), game])).values()];
    const reviewed = await reviewedKeys();
    const fresh = games.filter(game => !reviewed.has(memberGameKey(game)));
    if (games.length && !fresh.length) throw new Error(translate('As partidas selecionadas já foram revisadas.'));
    if (!fresh.length || fresh.length > batchLimit) throw new Error('Adicione de 1 a 10 partidas.');
    const cores = navigator.hardwareConcurrency || 2;
    const memory = navigator.deviceMemory;
    const compact = matchMedia('(pointer: coarse)').matches;
    const memoryBudget = memory ? Math.floor(memory / 2) : compact ? 1 : 2;
    const auto = Math.max(1, Math.min(compact ? 2 : 6, Math.floor((cores - 1) / 2), memoryBudget));
    concurrency = Math.min(maxSlots, slots.value === 'auto' ? auto : Number(slots.value), fresh.length);
    jobs.replaceChildren();
    total = fresh.length;
    finished = succeeded = 0;
    pending = fresh.map(addJob);
    status.textContent = 'Iniciando revisões…';
    pump();
  } catch (error) {
    status.textContent = error.message;
    busy = submit.disabled = false;
  }
});
