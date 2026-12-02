const endpoint = 'https://iqlfryqkbmadmirkxlvv.supabase.co/auth/v1';
const publicKey = 'sb_publishable_aibr2XZrnl8UOewm8sc3Jg_7BUDQTxG';
const sessionKey = 'move-by-move/account-session/v1';
const dialog = document.getElementById('account');
const signIn = document.getElementById('account-sign-in');
const profile = document.getElementById('account-profile');
const status = document.getElementById('account-status');
const name = document.getElementById('account-name');
let token = sessionStorage.getItem(sessionKey);

async function auth(path, { method = 'GET', body, authenticated = true } = {}) {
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
  if (!response.ok) throw new Error(String(response.status));
  return response.status === 204 ? null : response.json();
}

function displayUser(user) {
  signIn.hidden = Boolean(user);
  profile.hidden = !user;
  document.getElementById('account-address').textContent = user?.email ?? '';
  name.value = user?.user_metadata?.display_name ?? '';
}

function clearSession() {
  token = null;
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
  status.textContent = 'Confira seu e-mail para abrir o link de acesso.';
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
    token = accessToken;
    sessionStorage.setItem(sessionKey, token);
    if (!dialog.open) dialog.showModal();
    void loadUser();
  }
}
