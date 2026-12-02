const endpoint = 'https://iqlfryqkbmadmirkxlvv.supabase.co/auth/v1';
const publicKey = 'sb_publishable_aibr2XZrnl8UOewm8sc3Jg_7BUDQTxG';
const sessionKey = 'move-by-move/account-session/v1';
const dialog = document.getElementById('account');
const signIn = document.getElementById('account-sign-in');
const profile = document.getElementById('account-profile');
const status = document.getElementById('account-status');
const name = document.getElementById('account-name');
const persistentKey = 'move-by-move/account-session/v2';
function readSession() {
  try { return JSON.parse(localStorage.getItem(persistentKey)); } catch { return null; }
}
let session = readSession();
let token = session?.access_token ?? sessionStorage.getItem(sessionKey);
let refreshRequest;

function saveSession(value) {
  session = value;
  token = value.access_token;
  if (value.refresh_token) {
    try { localStorage.setItem(persistentKey, JSON.stringify(value)); } catch { /* Storage unavailable. */ }
  }
  sessionStorage.setItem(sessionKey, token);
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
      if (!refreshToken) throw new Error('401');
      saveSession(await auth('/token?grant_type=refresh_token', {
        method: 'POST', authenticated: false, body: { refresh_token: refreshToken },
      }));
    };
    refreshRequest = (navigator.locks
      ? navigator.locks.request(persistentKey, refresh)
      : refresh()).finally(() => { refreshRequest = null; });
  }
  return refreshRequest;
}
window.addEventListener('storage', event => {
  if (event.key !== persistentKey) return;
  session = readSession();
  token = session?.access_token ?? null;
  if (!token) {
    sessionStorage.removeItem(sessionKey);
    displayUser(null);
  } else if (dialog.open) void loadUser();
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
  if (response.status === 401 && authenticated && retry && session?.refresh_token) {
    try {
      await refreshSession(requestToken);
    } catch (error) {
      if (['400', '401', '403'].includes(error.message)) clearSession();
      throw error;
    }
    return auth(path, { method, body, authenticated, retry: false });
  }
  if (!response.ok) throw new Error(String(response.status));
  return response.status === 204 ? null : response.json();
}

function displayUser(user) {
  signIn.hidden = Boolean(user);
  profile.hidden = !user;
  document.getElementById('account-address').textContent = user?.email ?? '';
  name.value = user?.user_metadata?.display_name ?? '';
  document.dispatchEvent(new CustomEvent('account-profile-view', { detail: Boolean(user) }));
}

function clearSession() {
  token = null;
  session = null;
  try { localStorage.removeItem(persistentKey); } catch { /* Storage unavailable. */ }
  sessionStorage.removeItem(sessionKey);
  displayUser(null);
}

async function loadUser() {
  if (!token) return;
  try {
    displayUser(await auth('/user'));
  } catch (error) {
    if (['401', '403'].includes(error.message)) clearSession();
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

document.getElementById('account-open').onclick = () => {
  if (!dialog.open) dialog.showModal();
  void loadUser();
};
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
  displayUser(await auth('/user', { method: 'PUT', body: { data: { display_name: displayName } } }));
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
  history.replaceState(history.state, '', location.pathname + location.search);
  const accessToken = callback.get('access_token');
  if (accessToken) {
    saveSession({ access_token: accessToken, refresh_token: callback.get('refresh_token') });
    if (!dialog.open) dialog.showModal();
    void loadUser();
  }
}
