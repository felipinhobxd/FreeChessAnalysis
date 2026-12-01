export const LICHESS_EXPLORER_BASE = 'https://explorer.lichess.org';
export const OPENING_EXPLORER_CACHE_KEY = 'move-by-move/lichess-opening-explorer-cache/v1';
export const OPENING_EXPLORER_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const TOKEN_PATTERN = /^[A-Za-z0-9_]{1,512}$/;
const UCI_PATTERN = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const MAX_CACHE_ENTRIES = 40;
const memoryCache = new Map();
let requestActive = false;
let rateLimitedUntil = 0;

export function validateLichessToken(value) {
  const token = String(value ?? '').trim();
  return TOKEN_PATTERN.test(token) ? token : null;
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
  try { globalThis.localStorage?.removeItem(OPENING_EXPLORER_CACHE_KEY); } catch {}
}

export function openingExplorerCooldownRemaining(now = Date.now()) {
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
      rateLimitedUntil = Math.max(rateLimitedUntil, now + 60_000);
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
