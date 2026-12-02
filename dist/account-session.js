export const persistentKey = 'move-by-move/account-session/v2';
const legacyKey = 'move-by-move/account-session/v1';

function fromStorage(storage) {
  try {
    const value = JSON.parse(storage().getItem(persistentKey));
    return typeof value?.access_token === 'string' && value.access_token ? value : null;
  } catch { return null; }
}

export function readSession() {
  const stored = fromStorage(() => localStorage) ?? fromStorage(() => sessionStorage);
  if (stored) return stored;
  try {
    const access = sessionStorage.getItem(legacyKey);
    return access ? { access_token: access } : null;
  } catch { return null; }
}

export function persistSession(value) {
  const payload = JSON.stringify({ access_token: value.access_token, refresh_token: value.refresh_token });
  try { sessionStorage.setItem(persistentKey, payload); } catch { /* Storage can be blocked. */ }
  if (value.refresh_token) {
    try { localStorage.setItem(persistentKey, payload); } catch { /* Tab storage still survives reload. */ }
  }
}

export function removeSession() {
  try { localStorage.removeItem(persistentKey); } catch { /* Storage can be blocked. */ }
  try {
    sessionStorage.removeItem(persistentKey);
    sessionStorage.removeItem(legacyKey);
  } catch { /* Storage can be blocked. */ }
}

const endedCodes = new Set(['refresh_token_not_found', 'refresh_token_already_used',
  'session_not_found', 'session_expired', 'user_not_found', 'user_banned']);

export function sessionEnded(error) {
  return endedCodes.has(error?.code) || error?.code === 'missing_refresh_token';
}
