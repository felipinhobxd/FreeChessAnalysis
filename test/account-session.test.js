import assert from 'node:assert/strict';
import test from 'node:test';
import { readSession, persistSession, removeSession, sessionEnded, persistentKey } from '../dist/account-session.js';

function storage() {
  const map = new Map();
  return { setItem: (key, value) => map.set(key, value), getItem: key => map.get(key),
    removeItem: key => map.delete(key) };
}

test('reload preserves both tokens even when persistent storage is blocked', () => {
  globalThis.localStorage = { setItem() { throw Error('blocked'); }, getItem() { throw Error('blocked'); } };
  globalThis.sessionStorage = storage();
  const value = { access_token: 'access', refresh_token: 'refresh' };
  persistSession(value);
  assert.deepEqual(readSession(), value);
  removeSession();
  assert.equal(readSession(), null);
});

test('new tabs prefer the shared rotated refresh token and logout clears both stores', () => {
  globalThis.localStorage = storage();
  globalThis.sessionStorage = storage();
  persistSession({ access_token: 'old', refresh_token: 'old-refresh' });
  const current = { access_token: 'new', refresh_token: 'new-refresh' };
  localStorage.setItem(persistentKey, JSON.stringify(current));
  assert.deepEqual(readSession(), current);
  removeSession();
  assert.equal(readSession(), null);
});

test('only definitive auth errors require a new email', () => {
  assert.equal(sessionEnded({ code: 'refresh_token_not_found' }), true);
  assert.equal(sessionEnded({ code: 'session_expired' }), true);
  assert.equal(sessionEnded({ code: 'missing_refresh_token' }), true);
  assert.equal(sessionEnded({ code: 'request_timeout' }), false);
  assert.equal(sessionEnded(new Error('503')), false);
  assert.equal(sessionEnded(new Error('401')), false);
});
