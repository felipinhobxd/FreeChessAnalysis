import { icon } from './board-ui.js';
const profileKey = 'move-by-move/account-rail/v1';
import { persistentKey, readSession } from './account-session.js';
export const validAvatar = value => typeof value === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,16000}$/.test(value);

export function readRailProfile() {
  try {
    if (readSession()) return JSON.parse(localStorage.getItem(profileKey));
  } catch { /* Optional device storage. */ }
  return null;
}

export function profileHandle(name) {
  return String(name ?? '').normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
}

function paint() {
  const button = document.getElementById('account-open');
  if (!button) return;
  const profile = readRailProfile();
  const handle = profileHandle(profile?.name);
  button.href = handle ? '/member/' + handle : '/member';
  button.querySelector('.account-rail-name').textContent = profile?.name || 'Minha conta';
  const photo = button.querySelector('.account-rail-photo');
  photo.hidden = !validAvatar(profile?.avatar);
  if (photo.hidden) photo.removeAttribute('src');
  else photo.src = profile.avatar;
}
export function updateRail(user) {
  try {
    if (user) localStorage.setItem(profileKey, JSON.stringify({
      name: user.user_metadata?.display_name,
      avatar: validAvatar(user.user_metadata?.avatar) ? user.user_metadata.avatar : null,
    }));
    else localStorage.removeItem(profileKey);
  } catch { /* Optional device storage. */ }
  paint();
}
globalThis.addEventListener?.('storage', event => {
  if ([profileKey, persistentKey].includes(event.key)) paint();
});
if (typeof document !== 'undefined') {
  if (document.body.matches('.member-page, .batch-page')) {
    for (const placeholder of document.querySelectorAll('.masthead [data-icon]')) {
      placeholder.replaceWith(icon(placeholder.dataset.icon));
    }
  }
  paint();
}
