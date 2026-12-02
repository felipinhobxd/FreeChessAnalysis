const profileKey = 'move-by-move/account-rail/v1';
const sessionKey = 'move-by-move/account-session/v2';
export const validAvatar = value => typeof value === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,16000}$/.test(value);

function paint() {
  const button = document.getElementById('account-open');
  if (!button) return;
  let profile;
  try {
    if (localStorage.getItem(sessionKey)) profile = JSON.parse(localStorage.getItem(profileKey));
  } catch { /* Optional device storage. */ }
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
addEventListener('storage', event => {
  if ([profileKey, sessionKey].includes(event.key)) paint();
});
paint();
