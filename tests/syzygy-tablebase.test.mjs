import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  SYZYGY_CACHE_KEY,
  SYZYGY_COOLDOWN_KEY,
  SYZYGY_TABLEBASE_BASE,
  buildSyzygyTablebaseUrl,
  clearSyzygyTablebaseCache,
  countFenPieces,
  compareSyzygyMove,
  fetchSyzygyTablebase,
  normalizeSyzygyResponse,
  syzygyCooldownRemaining,
  syzygyEligibility,
} from '../dist/syzygy-tablebase.js';

const fen = '7k/8/5KQ1/8/8/8/8/8 w - - 0 1';
const payload = {
  category: 'win',
  dtz: 1,
  precise_dtz: 1,
  dtm: 17,
  dtc: null,
  checkmate: false,
  stalemate: false,
  insufficient_material: false,
  moves: [
    {
      uci: 'g6g7',
      san: 'Qg7#',
      category: 'loss',
      dtz: -1,
      precise_dtz: -1,
      dtm: -16,
      zeroing: false,
      conversion: false,
      checkmate: true,
      stalemate: false,
    },
    {
      uci: 'g6h6',
      san: 'Qh6+',
      category: 'loss',
      dtz: -3,
      precise_dtz: -3,
      dtm: -18,
      zeroing: false,
      conversion: false,
      checkmate: false,
      stalemate: false,
    },
  ],
};

function storageMock() {
  const values = new Map();
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  };
}

function response(data, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => data };
}

test('counts standard FEN pieces and accepts eligible two-to-seven-piece positions', () => {
  assert.equal(countFenPieces(fen), 3);
  assert.equal(countFenPieces('8/8/8/8/8/2k5/2p5/2KQ4 w - - 0 1'), 4);
  assert.deepEqual(syzygyEligibility(fen), {
    eligible: true, pieces: 3, reason: null, turn: 'w',
  });
  const seven = syzygyEligibility('8/8/8/8/8/2k5/2p5/3KQRBN w - - 0 1');
  assert.equal(seven.eligible, true);
  assert.equal(seven.pieces, 7);
});

test('rejects more than seven pieces, castling rights, en-passant and malformed FEN', () => {
  const eightPieces = '8/8/8/8/8/2k5/2p5/2KQRBNP w - - 0 1';
  assert.equal(syzygyEligibility(eightPieces).reason, 'too-many-pieces');
  assert.equal(syzygyEligibility('7k/8/5KQ1/8/8/8/8/8 w K - 0 1').reason, 'castling-rights');
  assert.equal(syzygyEligibility('7k/8/8/3pP3/8/8/8/K7 w - d6 0 2').reason, 'en-passant');
  assert.equal(syzygyEligibility('8/8/8/8/8/8/8/8 w - - 0 1').reason, 'invalid-fen');
  assert.throws(() => countFenPieces('not a fen'), /six fields/);
});

test('builds the public standard-tablebase URL with a complete FEN', () => {
  const url = new URL(buildSyzygyTablebaseUrl(fen));
  assert.equal(url.origin, SYZYGY_TABLEBASE_BASE);
  assert.equal(url.pathname, '/standard');
  assert.equal(url.searchParams.get('fen'), fen.replace(/ /g, '_'));
  assert.throws(() => buildSyzygyTablebaseUrl('8/8/8/8/8/8/8/8 w - - 0 1'), /exactly one king/);
});

test('normalizes WDL categories, DTZ/DTM and candidate moves without losing 50-move nuances', () => {
  const result = normalizeSyzygyResponse({
    ...payload,
    category: 'cursed-win',
    dtz: 164,
    precise_dtz: null,
    moves: payload.moves,
  });
  assert.equal(result.category, 'cursed-win');
  assert.equal(result.dtz, 164);
  assert.equal(result.preciseDtz, null);
  assert.equal(result.dtm, 17);
  assert.equal(result.moves[0].uci, 'g6g7');
  assert.equal(result.moves[0].category, 'loss');
  assert.equal(result.moves[0].checkmate, true);
  assert.throws(() => normalizeSyzygyResponse({ category: 'win', moves: 'invalid' }), /invalid/);
  assert.throws(() => normalizeSyzygyResponse({ category: 'not-a-category', moves: [] }), /invalid/);
});

test('fetches one tablebase position and serves the normalized result from local cache', async () => {
  clearSyzygyTablebaseCache();
  const storage = storageMock();
  const calls = [];
  const first = await fetchSyzygyTablebase({
    fen,
    storage,
    now: 10_000,
    fetcher: async (url, options) => {
      calls.push({ url, options });
      return response(payload);
    },
  });
  assert.equal(first.category, 'win');
  assert.equal(first.cached, false);
  assert.equal(first.dtm, 17);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.method, 'GET');
  assert.equal(calls[0].options.headers.Accept, 'application/json');
  assert.equal('Authorization' in calls[0].options.headers, false);
  assert.ok(storage.getItem(SYZYGY_CACHE_KEY));

  const second = await fetchSyzygyTablebase({
    fen,
    storage,
    now: 10_001,
    fetcher: async () => { throw new Error('cache should avoid a second request'); },
  });
  assert.equal(second.category, 'win');
  assert.equal(second.cached, true);
  assert.equal(calls.length, 1);
});

test('returns no result for an uncovered position without treating it as a server failure', async () => {
  clearSyzygyTablebaseCache();
  const result = await fetchSyzygyTablebase({ fen, storage: storageMock(), fetcher: async () => response(null, 404) });
  assert.equal(result, null);
});

test('starts a full persistent 60-second cooldown when HTTP 429 arrives', async () => {
  clearSyzygyTablebaseCache();
  const storage = storageMock();
  let responseTime = 20_000;
  await assert.rejects(
    fetchSyzygyTablebase({
      fen,
      storage,
      now: 10_000,
      clock: () => responseTime,
      fetcher: async () => {
        responseTime = 30_000;
        return response(null, 429);
      },
    }),
    error => error.code === 'rate-limited' && error.retryAfterMs === 60_000,
  );
  assert.equal(syzygyCooldownRemaining(responseTime, storage), 60_000);
  assert.ok(storage.getItem(SYZYGY_COOLDOWN_KEY));
  await assert.rejects(
    fetchSyzygyTablebase({
      fen: fen.replace(' w ', ' b '),
      storage,
      now: 89_000,
      clock: () => responseTime,
      fetcher: async () => { throw new Error('must not bypass the cooldown'); },
    }),
    error => error.code === 'rate-limited' && error.retryAfterMs === 1_000,
  );
  assert.equal(syzygyCooldownRemaining(90_000, storage), 0);
});

test('serializes tablebase requests and lets the second caller fail fast', async () => {
  clearSyzygyTablebaseCache();
  let release;
  const pending = fetchSyzygyTablebase({
    fen,
    storage: storageMock(),
    fetcher: () => new Promise(resolve => { release = resolve; }),
  });
  await new Promise(resolve => setImmediate(resolve));
  await assert.rejects(
    fetchSyzygyTablebase({
      fen: fen.replace(' w ', ' b '),
      storage: storageMock(),
      fetcher: async () => response(payload),
    }),
    error => error.code === 'request-active',
  );
  release(response(payload));
  assert.equal((await pending).category, 'win');
});

test('rejects unsupported positions before making a network request', async () => {
  let called = false;
  await assert.rejects(
    fetchSyzygyTablebase({
      fen: '8/8/8/8/8/2k5/2p5/2KQRBNP w - - 0 1',
      fetcher: async () => { called = true; return response(payload); },
    }),
    error => error.code === 'too-many-pieces',
  );
  assert.equal(called, false);
});


test('keeps the full candidate list so Stockfish moves beyond the first ten can be compared', () => {
  const extraMoves = ['a1b1', 'b1c1', 'c1d1', 'd1e1', 'e1f1', 'f1g1', 'g1h1', 'h1a2', 'a2b2', 'b2c2'];
  const extras = extraMoves.map((uci, index) => ({
    ...payload.moves[1],
    uci,
    san: 'R' + (index + 1),
  }));
  const normalized = normalizeSyzygyResponse({
    ...payload,
    moves: [payload.moves[0], ...extras, payload.moves[1]],
  });
  assert.equal(normalized.moves.length, 12);
  assert.equal(normalized.moves[11].uci, 'g6h6');
  const comparison = compareSyzygyMove('g6h6', normalized.moves);
  assert.equal(comparison.status, 'ranked-lower');
  assert.equal(comparison.rank, 12);
});

test('compares Stockfish with Syzygy using move rank, WDL category and precise or rounded DTZ', () => {
  const top = { uci: 'g6g7', category: 'loss', dtz: -1, preciseDtz: -1 };
  const exactTie = { uci: 'g6h6', category: 'loss', dtz: -1, preciseDtz: -1 };
  const roundedTie = { uci: 'g6f6', category: 'loss', dtz: -1, preciseDtz: null };
  const lower = { uci: 'g6e6', category: 'draw', dtz: 0, preciseDtz: 0 };
  assert.equal(compareSyzygyMove('g6g7', [top, exactTie]).status, 'same-best-move');
  const exact = compareSyzygyMove('g6h6', [top, exactTie]);
  assert.equal(exact.status, 'same-precise-result');
  assert.equal(exact.rank, 2);
  const rounded = compareSyzygyMove('g6f6', [top, roundedTie]);
  assert.equal(rounded.status, 'same-rounded-result');
  assert.equal(rounded.rank, 2);
  assert.equal(compareSyzygyMove('g6e6', [top, lower]).status, 'ranked-lower');
  assert.equal(compareSyzygyMove(null, [top]).status, 'no-engine-move');
  assert.equal(compareSyzygyMove('g6h6', []).status, 'no-tablebase-moves');
  assert.equal(compareSyzygyMove('a1a2', [top]).status, 'not-listed');
});
