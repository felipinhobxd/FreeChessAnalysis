import { persistentKey, readSession, persistSession, removeSession, sessionEnded } from './account-session.js';
import { profileHandle, readRailProfile, updateRail, validAvatar } from './account-rail.js';
import { loadMemberArchive, memberGameKey } from './member-archive.js';
import { renderMemberProgress } from './member-progress-view.js';
import { initLanguage, getLanguage } from './i18n.js';
import { listStudies } from './study-storage.js';

initLanguage();
const endpoint = 'https://iqlfryqkbmadmirkxlvv.supabase.co/auth/v1';
const publicKey = 'sb_publishable_aibr2XZrnl8UOewm8sc3Jg_7BUDQTxG';
const signIn = document.getElementById('account-sign-in');
const profile = document.getElementById('account-profile');
const status = document.getElementById('account-status');
const name = document.getElementById('account-name');
const retrySession = document.getElementById('account-retry');
retrySession?.addEventListener('click', () => void loadUser());
let session = readSession();
let token = session?.access_token;
let refreshRequest;
let archiveRequest;
let identityRequest = 0;

function saveSession(value) {
  session = value;
  token = value.access_token;
  persistSession(value);
}

async function refreshSession(expiredToken) {
  if (!refreshRequest) {
    const refresh = async () => {
      const stored = readSession();
      if (stored?.access_token && stored.access_token !== expiredToken) {
        saveSession(stored);
        return;
      }
      const refreshToken = stored?.refresh_token ?? session?.refresh_token;
      if (!refreshToken) throw Object.assign(new Error('Session expired'), { code: 'missing_refresh_token' });
      const renewed = await auth('/token?grant_type=refresh_token', {
        method: 'POST', authenticated: false, body: { refresh_token: refreshToken },
      });
      if (token === expiredToken) saveSession(renewed);
    };
    refreshRequest = (navigator.locks
      ? navigator.locks.request(persistentKey, refresh)
      : refresh()).finally(() => { refreshRequest = null; });
  }
  return refreshRequest;
}
window.addEventListener('storage', event => {
  if (event.key !== persistentKey) return;
  if (!event.newValue) {
    clearSession();
    return;
  }
  session = readSession();
  token = session?.access_token ?? null;
  if (token) void loadUser();
});

async function auth(path, { method = 'GET', body, authenticated = true, retry = true } = {}) {
  const requestToken = token;
  const response = await fetch(endpoint + path, {
    method,
    headers: {
      apikey: publicKey,
      'Content-Type': 'application/json',
      ...(authenticated && token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    const error = Object.assign(new Error(String(response.status)), { code: detail.error_code ?? detail.code });
    if (authenticated && retry && requestToken &&
      (response.status === 401 || (response.status === 403 && (sessionEnded(error) || error.code === 'bad_jwt')))) {
      if (token === requestToken) await refreshSession(requestToken);
      if (token) return auth(path, { method, body, authenticated, retry: false });
    }
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

function paintIdentity(nickname, photo) {
  const handle = profileHandle(nickname);
  document.getElementById('member-name').textContent = nickname || 'Minha conta';
  const alias = document.getElementById('member-handle');
  alias.hidden = !handle;
  alias.textContent = handle ? '@' + handle : '';
  const url = handle ? '/member/' + handle : '/member';
  if (location.pathname !== url) history.replaceState(history.state, '', url + location.search + location.hash);
  const avatar = document.getElementById('member-avatar');
  avatar.hidden = !validAvatar(photo);
  document.getElementById('member-initial').hidden = !avatar.hidden;
  if (avatar.hidden) avatar.removeAttribute('src');
  else if (avatar.getAttribute('src') !== photo) avatar.src = photo;
}

function displayUser(user, studies) {
  updateRail(user);
  signIn.hidden = Boolean(user);
  profile.hidden = !user;
  document.getElementById('member-edit').hidden = !user;
  document.getElementById('member-jumps').hidden = !user;
  document.getElementById('account-address').textContent = user?.email ?? '';
  name.value = user?.user_metadata?.display_name ?? '';
  paintIdentity(name.value, user?.user_metadata?.avatar);
  document.getElementById('member-history').hidden = !user;
  archiveRequest?.abort();
  if (user) void renderGames(name.value, studies);
  else {
    document.getElementById('member-games').replaceChildren();
    document.getElementById('member-progress').replaceChildren();
  }
}

function clearSession() {
  identityRequest++;
  token = null;
  session = null;
  removeSession();
  if (retrySession) retrySession.hidden = true;
  displayUser(null);
}

async function loadUser() {
  if (!token) return;
  const request = ++identityRequest;
  retrySession.hidden = true;
  status.textContent = '';
  const studies = listStudies().catch(() => []);
  try {
    const user = await auth('/user');
    if (token && request === identityRequest) displayUser(user, studies);
  } catch (error) {
    if (request !== identityRequest) return;
    if (sessionEnded(error)) {
      clearSession();
      return;
    }
    if (retrySession) retrySession.hidden = false;
    status.textContent = 'Não foi possível abrir sua sessão. Tente novamente.';
  }
}

function submit(form, handler) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter;
    if (!button || button.disabled) return;
    button.disabled = true;
    status.textContent = '';
    try {
      await handler();
    } catch (error) {
      status.textContent = error.message === '429'
        ? 'Aguarde um pouco antes de tentar novamente.'
        : 'Não foi possível concluir. Tente novamente.';
    } finally {
      button.disabled = false;
    }
  });
}

submit(signIn, async () => {
  const redirect = new URL('/analysis', location.origin);
  await auth('/otp?redirect_to=' + encodeURIComponent(redirect.href), {
    method: 'POST',
    authenticated: false,
    body: { email: document.getElementById('account-email').value.trim(), create_user: true },
  });
  status.textContent = 'Confira seu e-mail para abrir o link de acesso. O envio pode levar de 30 segundos a 1 minuto. Se não chegar, confira a pasta de spam.';
});
submit(profile, async () => {
  const displayName = name.value.trim();
  if (!displayName) {
    status.textContent = 'Digite um nome para o perfil.';
    return;
  }
  const file = document.getElementById('account-photo').files[0];
  const data = { display_name: displayName };
  if (file) data.avatar = await avatarData(file);
  displayUser(await auth('/user', { method: 'PUT', body: { data } }));
  document.getElementById('account-photo').value = '';
  status.textContent = 'Perfil salvo.';
});
document.getElementById('account-sign-out').onclick = async () => {
  try {
    await auth('/logout?scope=local', { method: 'POST' });
  } catch {
    status.textContent = 'Não foi possível encerrar a sessão. Tente novamente.';
    return;
  }
  clearSession();
  status.textContent = 'Sessão encerrada.';
};

const callback = new URLSearchParams(location.hash.slice(1));
if (callback.get('type') === 'magiclink' || callback.get('type') === 'signup') {
  const accessToken = callback.get('access_token');
  if (accessToken) saveSession({ access_token: accessToken, refresh_token: callback.get('refresh_token') });
  history.replaceState(history.state, '', location.pathname + location.search);
}
if (token) {
  const cached = readRailProfile();
  if (cached?.name) paintIdentity(cached.name, cached.avatar);
  signIn.hidden = true;
}
void loadUser();

document.querySelector('#member-jumps a[href="#member-settings"]').addEventListener('click', () => {
  document.getElementById('member-edit').open = true;
});

async function avatarData(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5_000_000) throw new Error('photo');
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const edge = Math.min(bitmap.width, bitmap.height);
    canvas.getContext('2d').drawImage(bitmap, (bitmap.width - edge) / 2, (bitmap.height - edge) / 2, edge, edge, 0, 0, 96, 96);
    const data = canvas.toDataURL('image/jpeg', 0.68);
    if (data.length > 16000) throw new Error('photo');
    return data;
  } finally { bitmap.close(); }
}

async function renderGames(nickname, studies = listStudies().catch(() => [])) {
  const request = new AbortController();
  archiveRequest = request;
  const profileToken = token;
  const stored = (await studies).filter(game => typeof game.data?.pgn === 'string');
  let legacy = [];
  try {
    const archive = JSON.parse(localStorage.getItem('livro-de-lances/arquivo/v1'));
    if (Array.isArray(archive)) legacy = archive;
  } catch { /* The old archive is optional. */ }
  const known = new Set(stored.map(memberGameKey));
  const games = [...stored];
  for (const game of legacy) {
    const pgn = game?.data?.pgn;
    if (typeof pgn !== 'string') continue;
    const key = memberGameKey(game);
    if (known.has(key)) continue;
    known.add(key);
    games.push({ ...game, id: null });
  }
  games.sort((left, right) => (right.date || 0) - (left.date || 0));
  if (request.signal.aborted || !token || profileToken !== token) return;
  const reviewed = games.filter(game => Array.isArray(game.analysis?.positions));
  const awards = document.getElementById('member-awards');
  awards.replaceChildren();
  for (const [goal, label] of [[1, 'Primeira revisão'], [10, '10 partidas revisadas'], [25, '25 partidas revisadas']]) {
    const item = document.createElement('li');
    item.textContent = label;
    item.dataset.earned = String(reviewed.length >= goal);
    awards.append(item);
  }
  const list = document.getElementById('member-games');
  const pages = document.getElementById('member-pages');
  const perPage = 12;
  const percent = new Intl.NumberFormat(getLanguage(), { style: 'percent', maximumFractionDigits: 1 });
  const date = new Intl.DateTimeFormat(getLanguage(), { dateStyle: 'medium' });
  let page = 1;
  let revision = 0;
  const precision = new WeakMap();
  async function showPage() {
    const current = ++revision;
    const totalPages = Math.max(1, Math.ceil(games.length / perPage));
    const visible = games.slice((page - 1) * perPage, page * perPage);
    const scores = await Promise.all(visible.map(game => {
      if (!game.analysis && !game.accuracy) return null;
      if (!precision.has(game)) precision.set(game,
        import('./member-history.js').then(module => module.savedPrecision(game)).catch(() => null));
      return precision.get(game);
    }));
    if (current !== revision || request.signal.aborted || profileToken !== token) return;
    list.replaceChildren();
    pages.replaceChildren();
    if (!games.length) list.textContent = 'Nenhuma partida no histórico.';
    for (const [label, target] of [['‹', page - 1], ...Array.from({ length: totalPages }, (_, i) => [String(i + 1), i + 1]).filter(([, n]) => n === 1 || n === totalPages || Math.abs(n - page) <= 2), ['›', page + 1]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.disabled = target < 1 || target > totalPages;
      if (target === page) button.setAttribute('aria-current', 'page');
      button.onclick = () => { page = target; void showPage(); };
      if (totalPages > 1) pages.append(button);
    }
    for (const [index, game] of visible.entries()) {
      const row = document.createElement('article');
      row.className = 'member-game';
      const title = document.createElement('strong');
      title.textContent = game.name;
      const played = document.createElement('small');
      if (Number.isFinite(game.date) && Math.abs(game.date) <= 8.64e15) played.textContent = date.format(game.date);
      const details = document.createElement('div');
      details.append(title, played);
      const link = document.createElement('a');
      link.href = game.id ? '/analysis?study=' + encodeURIComponent(game.id)
        : '/analysis#' + new URLSearchParams({ pgn: game.data.pgn, side: game.data.side || '' });
      link.textContent = scores[index]?.every(Number.isFinite)
        ? scores[index].map(value => percent.format(value / 100)).join(' / ')
        : game.analysis ? 'Abrir revisão salva' : 'Revisar';
      row.append(details, link);
      list.append(row);
    }
  }
  const controls = document.createElement('form');
  controls.className = 'member-archive-controls';
  const label = document.createElement('label');
  label.textContent = 'Usuário do Chess.com';
  const username = document.createElement('input');
  username.type = 'text';
  username.required = true;
  username.pattern = '[A-Za-z0-9_\\-]{1,30}';
  username.maxLength = 30;
  let preferred;
  let lastAccount;
  const archiveKey = 'move-by-move/member-archive-account/' + nickname.toLowerCase();
  try {
    preferred = JSON.parse(localStorage.getItem('move-by-move/chess-profile'));
    lastAccount = localStorage.getItem(archiveKey);
  } catch { /* A public account can still be entered manually. */ }
  const linked = preferred?.platform === 'chesscom' ? preferred.username : '';
  const validUsername = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,30}$/.test(value);
  username.value = [lastAccount, linked, nickname].find(validUsername) || '';
  label.append(username);
  const button = document.createElement('button');
  button.textContent = 'Buscar partidas';
  const notice = document.createElement('small');
  notice.setAttribute('role', 'status');
  controls.append(label, button, notice);
  if (list.previousElementSibling?.matches('.member-archive-controls')) list.previousElementSibling.remove();
  list.before(controls);

  const saved = [...games];
  const distinctReviews = new Map();
  for (const game of reviewed) {
    const key = memberGameKey(game);
    if (!distinctReviews.has(key) || (!distinctReviews.get(key).metrics && game.metrics)) distinctReviews.set(key, game);
  }
  const renderProgress = account => renderMemberProgress([...distinctReviews.values()], [account || nickname], getLanguage());
  let progressAccount = username.value;
  renderProgress(progressAccount);

  async function importHistory() {
    const account = username.value.trim();
    if (!validUsername(account) || button.disabled) return;
    button.disabled = username.disabled = true;
    notice.textContent = 'Buscando partidas públicas…';
    games.splice(0, games.length, ...saved);
    const keys = new Set(saved.map(memberGameKey));
    page = 1;
    void showPage();
    try {
      await loadMemberArchive(account, async month => {
        for (const game of month) {
          const key = memberGameKey(game);
          if (keys.has(key)) continue;
          keys.add(key);
          games.push(game);
        }
        games.sort((left, right) => (right.date || 0) - (left.date || 0));
        await showPage();
      }, request.signal);
      if (request.signal.aborted) return;
      try { localStorage.setItem(archiveKey, account); } catch { /* The account remains usable in this tab. */ }
      if (account.toLowerCase() !== progressAccount.toLowerCase()) {
        progressAccount = account;
        renderProgress(account);
      }
      notice.textContent = games.length + ' partidas no histórico';
    } catch (error) {
      if (!request.signal.aborted) notice.textContent = error.message === '404'
        ? 'Usuário não encontrado no Chess.com.'
        : 'Não foi possível carregar todo o histórico. Tente novamente.';
    } finally {
      button.disabled = username.disabled = false;
    }
  }
  controls.onsubmit = event => { event.preventDefault(); void importHistory(); };
  if (username.value && !request.signal.aborted) void importHistory();
  else await showPage();
}
