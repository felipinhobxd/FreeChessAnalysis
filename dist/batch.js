import { batchLimit, splitBatchPgn } from './batch-pgn.js';
import { initLanguage } from './i18n.js';

initLanguage();
const get = id => document.getElementById(id);
const form = get('batch-form');
const slots = get('batch-slots');
const jobs = get('batch-jobs');
const status = get('batch-status');
const submit = get('batch-submit');
const running = new Map();
const maxSlots = globalThis.MoveByMoveAndroid ? 1 : batchLimit;
let pending = [];
let concurrency = 1;
let busy = false;
let total = 0;
let finished = 0;
let succeeded = 0;
for (let i = 1; i <= maxSlots; i++) slots.add(new Option(String(i), String(i)));
slots.value = String(Math.min(maxSlots, navigator.hardwareConcurrency >= 8 ? 2 : 1));

function addJob(pgn, index) {
  const row = document.createElement('li');
  const name = document.createElement('strong');
  const player = tag => pgn.match(new RegExp('^\\[' + tag + ' "([^"]+)"\\]', 'm'))?.[1];
  name.textContent = [player('White'), player('Black')].filter(Boolean).join(' × ') || 'Partida ' + (index + 1);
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
  const job = { pgn, row, state, progress, cancel };
  cancel.onclick = () => {
    pending = pending.filter(item => item !== job);
    finish(job, 'Cancelada');
  };
  row.append(name, state, progress, cancel);
  jobs.append(row);
  return job;
}

function finish(job, label, id) {
  const frame = job.frame;
  if (frame) {
    running.delete(job.source);
    frame.remove();
  }
  clearTimeout(job.startup);
  job.state.textContent = label;
  job.cancel.remove();
  if (id) {
    const open = document.createElement('a');
    open.href = '/analysis?study=' + encodeURIComponent(id);
    open.textContent = 'Abrir revisão';
    job.row.append(open);
    job.progress.value = job.progress.max;
    succeeded++;
  } else job.progress.hidden = true;
  finished++;
  status.textContent = succeeded + '/' + total + ' · ' + (finished === total ? 'Fila encerrada' : 'Revisões concluídas');
  pump();
}

function pump() {
  while (pending.length && running.size < concurrency) {
    const job = pending.shift();
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'Stockfish';
    frame.src = '/batch-worker';
    job.frame = frame;
    job.state.textContent = 'Iniciando motor';
    document.body.append(frame);
    job.source = frame.contentWindow;
    running.set(job.source, job);
    job.startup = setTimeout(() => finish(job, 'Falha ao iniciar'), 30000);
  }
  if (!running.size && !pending.length) {
    busy = false;
    submit.disabled = false;
  }
}

addEventListener('message', event => {
  if (event.origin !== location.origin || !event.data?.batchReview) return;
  const job = running.get(event.source);
  if (!job) return;
  const msg = event.data;
  if (msg.type === 'ready') {
    clearTimeout(job.startup);
    job.state.textContent = 'Revisando';
    job.source.postMessage({ type: 'review-pgn', pgn: job.pgn, slots: concurrency }, location.origin);
  } else if (msg.type === 'progress') {
    job.progress.max = msg.total;
    job.progress.value = msg.done;
  } else if (msg.type === 'done' && /^[a-f0-9]{64}$/.test(msg.id)) finish(job, 'Concluída', msg.id);
  else if (msg.type === 'error') finish(job, 'Falha na revisão');
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  busy = submit.disabled = true;
  try {
    const files = [...get('batch-files').files];
    const input = get('batch-input').value;
    if (input.length + files.reduce((sum, file) => sum + file.size, 0) > 2_000_000) {
      throw new Error('O lote pode ter até 2 MB de PGN.');
    }
    const inputs = [input, ...await Promise.all(files.map(file => file.text()))];
    const games = [...new Set(inputs.flatMap(splitBatchPgn))];
    if (!games.length || games.length > batchLimit) throw new Error('Adicione de 1 a 10 partidas.');
    concurrency = Math.min(maxSlots, Number(slots.value), games.length);
    jobs.replaceChildren();
    total = games.length;
    finished = succeeded = 0;
    pending = games.map(addJob);
    status.textContent = 'Iniciando revisões…';
    pump();
  } catch (error) {
    status.textContent = error.message;
    busy = submit.disabled = false;
  }
});
