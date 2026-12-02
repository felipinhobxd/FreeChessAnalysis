const callback = new URLSearchParams(location.hash.slice(1));
if (['magiclink', 'signup'].includes(callback.get('type')) && callback.has('access_token')) {
  location.replace('/member' + location.hash);
}
