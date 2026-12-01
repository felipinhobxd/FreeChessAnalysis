export const LICHESS_EXPLORER_BASE = 'https://explorer.lichess.org';
export const OPENING_EXPLORER_CACHE_KEY = 'move-by-move/lichess-opening-explorer-cache/v1';
export const OPENING_EXPLORER_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
export const OPENING_EXPLORER_COOLDOWN_KEY = 'move-by-move/lichess-opening-explorer-cooldown/v1';

const TOKEN_PATTERN = /^[A-Za-z0-9_]{1,4096}$/;
const UCI_PATTERN = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const MAX_CACHE_ENTRIES = 40;
const memoryCache = new Map();
let requestActive = false;
let rateLimitedUntil = 0;

export function validateLichessToken(value) {
  const token = String(value ?? '').trim();
  return TOKEN_PATTERN.test(token) ? token : null;
}

export const LICHESS_OAUTH_BASE = 'https://lichess.org';
export const LICHESS_OAUTH_CLIENT_ID = 'freechessanalysis.vercel.app';
export const LICHESS_OAUTH_SESSION_KEY = 'move-by-move/lichess-oauth-session/v1';

function toBase64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function randomBase64Url(byteLength = 32, cryptoProvider = globalThis.crypto) {
  const bytes = new Uint8Array(byteLength);
  cryptoProvider.getRandomValues(bytes);
  return toBase64Url(bytes);
}

export async function createLichessOAuthAuthorizationUrl({
  redirectUri,
  cryptoProvider = globalThis.crypto,
  sessionStorage = globalThis.sessionStorage,
} = {}) {
  if (typeof redirectUri !== 'string' || !/^https?:\/\//.test(redirectUri)) {
    throw new TypeError('A valid absolute redirect URI is required.');
  }
  if (!cryptoProvider?.subtle?.digest || !cryptoProvider?.getRandomValues) {
    throw new Error('Secure browser cryptography is required for Lichess login.');
  }
  if (!sessionStorage?.setItem) {
    throw new Error('Session storage is required for Lichess login.');
  }
  const verifier = randomBase64Url(48, cryptoProvider);
  const state = randomBase64Url(32, cryptoProvider);
  const digest = await cryptoProvider.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(verifier),
  );
  const challenge = toBase64Url(new Uint8Array(digest));
  const url = new URL('/oauth', LICHESS_OAUTH_BASE);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', LICHESS_OAUTH_CLIENT_ID);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('state', state);
  sessionStorage.setItem(LICHESS_OAUTH_SESSION_KEY, JSON.stringify({
    verifier, state, redirectUri,
    createdAt: Date.now(),
  }));
  return url.toString();
}

export async function exchangeLichessOAuthCode({
  code,
  codeVerifier,
  redirectUri,
  fetcher = globalThis.fetch,
} = {}) {
  if (typeof code !== 'string' || !code || typeof codeVerifier !== 'string' || !codeVerifier ||
      typeof redirectUri !== 'string' || !redirectUri) {
    throw new TypeError('The Lichess authorization code and PKCE verifier are required.');
  }
  if (typeof fetcher !== 'function') throw new Error('Fetch is not available in this browser.');
  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    code_verifier: codeVerifier,
    redirect_uri: redirectUri,
    client_id: LICHESS_OAUTH_CLIENT_ID,
  });
  const response = await fetcher(new URL('/api/token', LICHESS_OAUTH_BASE).toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: body.toString(),
  });
  let payload = null;
  try { payload = await response.json(); } catch { /* Use the HTTP status below. */ }
  if (!response.ok) {
    const detail = String(payload?.error_description || payload?.error || '').slice(0, 160);
    throw new Error('Lichess authorization failed (HTTP ' + response.status + ')' + (detail ? ': ' + detail : '.'));
  }
  const accessToken = validateLichessToken(payload?.access_token);
  if (String(payload?.token_type || '').toLowerCase() !== 'bearer' || !accessToken) {
    throw new Error('Lichess returned an invalid access token.');
  }
  return {
    accessToken,
    expiresIn: Number.isSafeInteger(payload.expires_in) && payload.expires_in > 0 ? payload.expires_in : null,
  };
}

export async function revokeLichessOAuthToken({
  token,
  fetcher = globalThis.fetch,
} = {}) {
  const accessToken = validateLichessToken(token);
  if (!accessToken) throw new TypeError('A valid Lichess access token is required.');
  if (typeof fetcher !== 'function') throw new Error('Fetch is not available in this browser.');
  const response = await fetcher(new URL('/api/token', LICHESS_OAUTH_BASE).toString(), {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  if (!response.ok && response.status !== 204) {
    throw new Error('Lichess token revocation failed (HTTP ' + response.status + ').');
  }
  return true;
}


export function buildOpeningExplorerUrl({
  source,
  fen,
  moves = [],
  ratings = [],
  speeds = [],
} = {}) {
  if (!['masters', 'lichess'].includes(source)) {
    throw new TypeError('Choose the Masters or Lichess opening database.');
  }
  if (typeof fen !== 'string' || !fen.trim() || fen.length > 120) {
    throw new TypeError('A valid starting FEN is required.');
  }
  if (!Array.isArray(moves) || moves.length > 256 ||
      moves.some(move => typeof move !== 'string' || !UCI_PATTERN.test(move))) {
    throw new TypeError('The move sequence contains an invalid UCI move.');
  }

  const url = new URL('/' + source, LICHESS_EXPLORER_BASE);
  url.searchParams.set('fen', fen.trim());
  if (moves.length) url.searchParams.set('play', moves.join(','));
  url.searchParams.set('moves', '10');

  if (source === 'masters') {
    url.searchParams.set('topGames', '0');
  } else {
    url.searchParams.set('variant', 'standard');
    url.searchParams.set('topGames', '0');
    url.searchParams.set('recentGames', '0');
    if (Array.isArray(ratings) && ratings.length) {
      url.searchParams.set('ratings', ratings.join(','));
    }
    if (Array.isArray(speeds) && speeds.length) {
      url.searchParams.set('speeds', speeds.join(','));
    }
  }
  return url.toString();
}

function count(value, field) {
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < 0) {
    throw new TypeError('Invalid opening-explorer field: ' + field);
  }
  return result;
}

export function normalizeOpeningExplorerResponse(payload, source = 'masters') {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new TypeError('The Lichess response is not a JSON object.');
  }
  const white = count(payload.white, 'white');
  const draws = count(payload.draws, 'draws');
  const black = count(payload.black, 'black');
  const total = white + draws + black;
  const opening = payload.opening && typeof payload.opening === 'object'
    ? {
        name: typeof payload.opening.name === 'string' ? payload.opening.name : null,
        eco: typeof payload.opening.eco === 'string' ? payload.opening.eco : null,
      }
    : null;
  const moves = (Array.isArray(payload.moves) ? payload.moves : []).slice(0, 10).map(item => {
    if (!item || typeof item !== 'object' || !UCI_PATTERN.test(String(item.uci || ''))) {
      return null;
    }
    const moveWhite = count(item.white, 'moves.white');
    const moveDraws = count(item.draws, 'moves.draws');
    const moveBlack = count(item.black, 'moves.black');
    const games = moveWhite + moveDraws + moveBlack;
    return {
      uci: item.uci,
      san: String(item.san || item.uci),
      white: moveWhite,
      draws: moveDraws,
      black: moveBlack,
      games,
      averageRating: Number.isSafeInteger(Number(item.averageRating)) && Number(item.averageRating) > 0
        ? Number(item.averageRating) : null,
      whiteScorePercent: games ? (moveWhite + moveDraws / 2) / games * 100 : null,
      blackScorePercent: games ? (moveBlack + moveDraws / 2) / games * 100 : null,
      opening: item.opening && typeof item.opening === 'object'
        ? { name: String(item.opening.name || ''), eco: String(item.opening.eco || '') }
        : null,
    };
  }).filter(Boolean);

  return {
    source,
    opening,
    white,
    draws,
    black,
    total,
    whiteScorePercent: total ? (white + draws / 2) / total * 100 : null,
    blackScorePercent: total ? (black + draws / 2) / total * 100 : null,
    moves,
  };
}

function cacheKey(source, fen, moves, ratings, speeds) {
  return JSON.stringify([source, fen, moves, ratings, speeds]);
}

function readPersistentCache(key, now) {
  try {
    const entries = JSON.parse(globalThis.localStorage?.getItem(OPENING_EXPLORER_CACHE_KEY) || '[]');
    if (!Array.isArray(entries)) return null;
    const item = entries.find(entry => entry?.key === key);
    if (!item || !Number.isFinite(item.savedAt) || now - item.savedAt > OPENING_EXPLORER_CACHE_TTL_MS) {
      return null;
    }
    return item.data && typeof item.data === 'object' ? { ...item.data, cached: true } : null;
  } catch {
    return null;
  }
}

function writePersistentCache(key, data, now) {
  const entry = { key, savedAt: now, data };
  memoryCache.set(key, entry);
  try {
    const previous = JSON.parse(globalThis.localStorage?.getItem(OPENING_EXPLORER_CACHE_KEY) || '[]');
    const entries = Array.isArray(previous) ? previous.filter(item => item?.key !== key) : [];
    entries.unshift(entry);
    globalThis.localStorage?.setItem(OPENING_EXPLORER_CACHE_KEY,
      JSON.stringify(entries.slice(0, MAX_CACHE_ENTRIES)));
  } catch {
    // Browser storage is an optional cache, never a prerequisite for lookup.
  }
}

export function clearOpeningExplorerCache() {
  memoryCache.clear();
  rateLimitedUntil = 0;
  try {
    globalThis.localStorage?.removeItem(OPENING_EXPLORER_CACHE_KEY);
    globalThis.localStorage?.removeItem(OPENING_EXPLORER_COOLDOWN_KEY);
  } catch {}
}

export function openingExplorerCooldownRemaining(now = Date.now()) {
  try {
    const stored = Number(globalThis.localStorage?.getItem(OPENING_EXPLORER_COOLDOWN_KEY));
    if (Number.isFinite(stored) && stored > rateLimitedUntil) rateLimitedUntil = stored;
  } catch { /* Session-level in-memory cooldown still applies. */ }
  return Math.max(0, rateLimitedUntil - now);
}

/**
 * Query one Lichess Explorer database. Requests are serialized within this
 * application instance and never retried automatically after HTTP 429.
 */
export async function fetchOpeningExplorer({
  source,
  fen,
  moves = [],
  ratings = [],
  speeds = [],
  token,
  fetcher = globalThis.fetch,
  signal,
  now = Date.now(),
  clock = () => Date.now(),
} = {}) {
  const accessToken = validateLichessToken(token);
  if (!accessToken) throw new Error('A valid Lichess personal API token is required.');
  if (typeof fetcher !== 'function') throw new Error('Fetch is not available in this browser.');

  const normalizedRatings = source === 'lichess' && Array.isArray(ratings) ? ratings : [];
  const normalizedSpeeds = source === 'lichess' && Array.isArray(speeds) ? speeds : [];
  const url = buildOpeningExplorerUrl({ source, fen, moves, ratings: normalizedRatings, speeds: normalizedSpeeds });
  const key = cacheKey(source, fen, moves, normalizedRatings, normalizedSpeeds);

  const cached = memoryCache.get(key);
  if (cached && now - cached.savedAt <= OPENING_EXPLORER_CACHE_TTL_MS) {
    return { ...cached.data, cached: true };
  }
  const persistent = readPersistentCache(key, now);
  if (persistent) {
    memoryCache.set(key, { key, savedAt: now, data: persistent });
    return persistent;
  }
  const cooldown = openingExplorerCooldownRemaining(now);
  if (cooldown > 0) {
    throw new Error('Lichess rate limit: wait ' + Math.ceil(cooldown / 1000) + ' seconds before trying again.');
  }
  if (requestActive) {
    throw new Error('Another Lichess Explorer request is already running.');
  }

  requestActive = true;
  try {
    const response = await fetcher(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: 'Bearer ' + accessToken,
      },
      signal,
    });
    if (response.status === 429) {
      rateLimitedUntil = Math.max(rateLimitedUntil, clock() + 60_000);
      try { globalThis.localStorage?.setItem(OPENING_EXPLORER_COOLDOWN_KEY, String(rateLimitedUntil)); } catch {}
      throw new Error('Lichess rate limit reached. Wait at least 60 seconds before retrying.');
    }
    if (response.status === 401 || response.status === 403) {
      throw new Error('Lichess rejected this token. Check that it is valid and has no restrictions.');
    }
    if (!response.ok) {
      throw new Error('Lichess Explorer returned HTTP ' + response.status + '.');
    }
    const payload = await response.json();
    const data = normalizeOpeningExplorerResponse(payload, source);
    writePersistentCache(key, data, now);
    return { ...data, cached: false };
  } finally {
    requestActive = false;
  }
}
