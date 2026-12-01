export const SYZYGY_TABLEBASE_BASE = 'https://tablebase.lichess.org';
export const SYZYGY_CACHE_KEY = 'move-by-move/syzygy-tablebase-cache/v1';
export const SYZYGY_COOLDOWN_KEY = 'move-by-move/syzygy-tablebase-cooldown/v1';
export const SYZYGY_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const CATEGORY_SET = new Set([
  'win', 'loss', 'draw', 'cursed-win', 'blessed-loss',
  'syzygy-win', 'syzygy-loss', 'maybe-win', 'maybe-loss', 'unknown',
]);
const UCI_PATTERN = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const MAX_CACHE_ENTRIES = 80;
const MAX_TABLEBASE_MOVES = 256;
const memoryCache = new Map();
let requestActive = false;
let rateLimitedUntil = 0;

export class SyzygyTablebaseError extends Error {
  constructor(message, code, details = {}) {
    super(message);
    this.name = 'SyzygyTablebaseError';
    this.code = code;
    Object.assign(this, details);
  }
}

function validInteger(value, field) {
  if (value === null || value === undefined) return null;
  const number = Number(value);
  if (!Number.isSafeInteger(number) || Math.abs(number) > 100_000) {
    throw new TypeError('Invalid Syzygy field: ' + field);
  }
  return number;
}

function validBoolean(value, field) {
  if (value === undefined || value === null) return false;
  if (typeof value !== 'boolean') throw new TypeError('Invalid Syzygy field: ' + field);
  return value;
}

export function countFenPieces(fen) {
  if (typeof fen !== 'string' || fen.length > 160) throw new TypeError('A valid FEN is required.');
  const fields = fen.trim().split(/\s+/);
  if (fields.length !== 6) throw new TypeError('The FEN must contain six fields.');
  const ranks = fields[0].split('/');
  if (ranks.length !== 8) throw new TypeError('The FEN board must contain eight ranks.');
  let pieces = 0;
  let whiteKings = 0;
  let blackKings = 0;
  for (const rank of ranks) {
    let squares = 0;
    for (const symbol of rank) {
      if (/^[1-8]$/.test(symbol)) squares += Number(symbol);
      else if (/^[prnbqkPRNBQK]$/.test(symbol)) {
        squares++;
        pieces++;
        if (symbol === 'K') whiteKings++;
        if (symbol === 'k') blackKings++;
      } else {
        throw new TypeError('The FEN board contains an invalid symbol.');
      }
    }
    if (squares !== 8) throw new TypeError('Each FEN rank must contain eight squares.');
  }
  if (pieces < 2 || whiteKings !== 1 || blackKings !== 1) {
    throw new TypeError('The FEN must contain exactly one king for each side.');
  }
  return pieces;
}

export function syzygyEligibility(fen) {
  let pieces;
  let fields;
  try {
    fields = String(fen ?? '').trim().split(/\s+/);
    pieces = countFenPieces(fen);
  } catch (error) {
    return { eligible: false, pieces: null, reason: 'invalid-fen', message: error.message };
  }
  if (!['w', 'b'].includes(fields[1])) {
    return { eligible: false, pieces, reason: 'invalid-fen', message: 'The side to move is invalid.' };
  }
  if (fields[2] !== '-') {
    return {
      eligible: false, pieces, reason: 'castling-rights',
      message: 'Syzygy does not encode castling rights. Continue until all castling rights are gone.',
    };
  }
  if (fields[3] !== '-') {
    return {
      eligible: false, pieces, reason: 'en-passant',
      message: 'This position has an en-passant right, which is not represented in the tablebase.',
    };
  }
  if (!/^\d+$/.test(fields[4]) || !/^\d+$/.test(fields[5])) {
    return { eligible: false, pieces, reason: 'invalid-fen', message: 'The FEN move counters are invalid.' };
  }
  if (pieces > 7) {
    return {
      eligible: false, pieces, reason: 'too-many-pieces',
      message: 'The Lichess Syzygy service covers standard chess positions with up to seven pieces.',
    };
  }
  return { eligible: true, pieces, reason: null, turn: fields[1] };
}

export function buildSyzygyTablebaseUrl(fen) {
  const eligibility = syzygyEligibility(fen);
  if (!eligibility.eligible) {
    throw new SyzygyTablebaseError(eligibility.message, eligibility.reason, { pieces: eligibility.pieces });
  }
  const url = new URL('/standard', SYZYGY_TABLEBASE_BASE);
  url.searchParams.set('fen', fen.trim().replace(/\s+/g, '_'));
  return url.toString();
}

export function normalizeSyzygyResponse(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload) ||
      !CATEGORY_SET.has(payload.category) || !Array.isArray(payload.moves)) {
    throw new TypeError('The Lichess tablebase response is invalid.');
  }
  const moves = payload.moves.slice(0, MAX_TABLEBASE_MOVES).map((move, index) => {
    if (!move || typeof move !== 'object' || !UCI_PATTERN.test(String(move.uci || '')) ||
        typeof move.san !== 'string' || move.san.length > 16 ||
        !CATEGORY_SET.has(move.category)) {
      return null;
    }
    return {
      uci: move.uci,
      san: move.san,
      category: move.category,
      dtz: validInteger(move.dtz, 'moves.dtz'),
      preciseDtz: validInteger(move.precise_dtz, 'moves.precise_dtz'),
      dtc: validInteger(move.dtc, 'moves.dtc'),
      dtm: validInteger(move.dtm, 'moves.dtm'),
      zeroing: validBoolean(move.zeroing, 'moves.zeroing'),
      conversion: validBoolean(move.conversion, 'moves.conversion'),
      checkmate: validBoolean(move.checkmate, 'moves.checkmate'),
      stalemate: validBoolean(move.stalemate, 'moves.stalemate'),
    };
  }).filter(Boolean);
  return {
    category: payload.category,
    dtz: validInteger(payload.dtz, 'dtz'),
    preciseDtz: validInteger(payload.precise_dtz, 'precise_dtz'),
    dtc: validInteger(payload.dtc, 'dtc'),
    dtm: validInteger(payload.dtm, 'dtm'),
    checkmate: validBoolean(payload.checkmate, 'checkmate'),
    stalemate: validBoolean(payload.stalemate, 'stalemate'),
    insufficientMaterial: validBoolean(payload.insufficient_material, 'insufficient_material'),
    moves,
  };
}

export function compareSyzygyMove(engineUci, moves) {
  if (typeof engineUci !== 'string' || !UCI_PATTERN.test(engineUci)) {
    return { status: 'no-engine-move', rank: null, engineMove: null, tablebaseBest: moves?.[0] || null };
  }
  if (!Array.isArray(moves) || !moves.length) {
    return { status: 'no-tablebase-moves', rank: null, engineMove: null, tablebaseBest: null };
  }
  const rank = moves.findIndex(move => move?.uci === engineUci);
  if (rank < 0) {
    return { status: 'not-listed', rank: null, engineMove: null, tablebaseBest: moves[0] };
  }
  const engineMove = moves[rank];
  const tablebaseBest = moves[0];
  if (rank === 0) {
    return { status: 'same-best-move', rank: 1, engineMove, tablebaseBest };
  }
  const sameCategory = engineMove.category === tablebaseBest.category;
  if (sameCategory && Number.isSafeInteger(engineMove.preciseDtz) &&
      Number.isSafeInteger(tablebaseBest.preciseDtz) &&
      engineMove.preciseDtz === tablebaseBest.preciseDtz) {
    return { status: 'same-precise-result', rank: rank + 1, engineMove, tablebaseBest };
  }
  if (sameCategory && Number.isSafeInteger(engineMove.dtz) &&
      Number.isSafeInteger(tablebaseBest.dtz) &&
      engineMove.dtz === tablebaseBest.dtz) {
    return { status: 'same-rounded-result', rank: rank + 1, engineMove, tablebaseBest };
  }
  return { status: 'ranked-lower', rank: rank + 1, engineMove, tablebaseBest };
}

function readStoredCache(fen, now, storage) {
  try {
    const rows = JSON.parse(storage?.getItem(SYZYGY_CACHE_KEY) || '[]');
    if (!Array.isArray(rows)) return null;
    const row = rows.find(item => item?.fen === fen);
    if (!row || !Number.isFinite(row.savedAt) || now < row.savedAt ||
        now - row.savedAt > SYZYGY_CACHE_TTL_MS) return null;
    return normalizeSyzygyResponse(row.data);
  } catch {
    return null;
  }
}

function writeStoredCache(fen, data, now, storage) {
  const row = { fen, savedAt: now, data };
  memoryCache.set(fen, row);
  try {
    const previous = JSON.parse(storage?.getItem(SYZYGY_CACHE_KEY) || '[]');
    const rows = Array.isArray(previous) ? previous.filter(item => item?.fen !== fen) : [];
    rows.unshift(row);
    storage?.setItem(SYZYGY_CACHE_KEY, JSON.stringify(rows.slice(0, MAX_CACHE_ENTRIES)));
  } catch {
    // Storage is a performance optimization, never a requirement for tablebase lookup.
  }
}

function readCooldown(storage) {
  try {
    const stored = Number(storage?.getItem(SYZYGY_COOLDOWN_KEY));
    if (Number.isFinite(stored) && stored > rateLimitedUntil) rateLimitedUntil = stored;
  } catch { /* Keep the in-memory cooldown. */ }
  return rateLimitedUntil;
}

export function syzygyCooldownRemaining(now = Date.now(), storage = globalThis.localStorage) {
  return Math.max(0, readCooldown(storage) - now);
}

export function clearSyzygyTablebaseCache(storage = globalThis.localStorage) {
  memoryCache.clear();
  rateLimitedUntil = 0;
  try {
    storage?.removeItem(SYZYGY_CACHE_KEY);
    storage?.removeItem(SYZYGY_COOLDOWN_KEY);
  } catch { /* Private browsing storage may be unavailable. */ }
}

export async function fetchSyzygyTablebase({
  fen,
  fetcher = globalThis.fetch,
  storage = globalThis.localStorage,
  signal,
  now = Date.now(),
  clock = () => Date.now(),
} = {}) {
  const url = buildSyzygyTablebaseUrl(fen);
  const key = fen.trim();
  const inMemory = memoryCache.get(key);
  if (inMemory && now >= inMemory.savedAt && now - inMemory.savedAt <= SYZYGY_CACHE_TTL_MS) {
    return { ...inMemory.data, cached: true };
  }
  const persisted = readStoredCache(key, now, storage);
  if (persisted) {
    memoryCache.set(key, { fen: key, savedAt: now, data: persisted });
    return { ...persisted, cached: true };
  }
  const wait = syzygyCooldownRemaining(now, storage);
  if (wait > 0) {
    throw new SyzygyTablebaseError(
      'Syzygy is rate-limited. Wait ' + Math.ceil(wait / 1000) + ' seconds before trying again.',
      'rate-limited',
      { retryAfterMs: wait },
    );
  }
  if (requestActive) {
    throw new SyzygyTablebaseError('Another Syzygy lookup is already running.', 'request-active');
  }
  if (typeof fetcher !== 'function') throw new SyzygyTablebaseError('Fetch is not available in this browser.', 'fetch-unavailable');

  requestActive = true;
  try {
    const response = await fetcher(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });
    if (response.status === 429) {
      rateLimitedUntil = Math.max(rateLimitedUntil, clock() + 60_000);
      try { storage?.setItem(SYZYGY_COOLDOWN_KEY, String(rateLimitedUntil)); } catch {}
      throw new SyzygyTablebaseError(
        'The Syzygy service returned HTTP 429. Wait at least 60 seconds before retrying.',
        'rate-limited',
        { retryAfterMs: Math.max(0, rateLimitedUntil - clock()) },
      );
    }
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new SyzygyTablebaseError('The Syzygy service returned HTTP ' + response.status + '.', 'http-error', {
        status: response.status,
      });
    }
    const payload = await response.json();
    const data = normalizeSyzygyResponse(payload);
    writeStoredCache(key, data, now, storage);
    return { ...data, cached: false };
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new SyzygyTablebaseError('The Syzygy lookup was cancelled.', 'aborted');
    }
    throw error;
  } finally {
    requestActive = false;
  }
}
