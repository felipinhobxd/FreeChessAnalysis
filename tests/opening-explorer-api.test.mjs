import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LICHESS_EXPLORER_BASE,
  OPENING_EXPLORER_CACHE_KEY,
  buildOpeningExplorerUrl,
  clearOpeningExplorerCache,
  fetchOpeningExplorer,
  normalizeOpeningExplorerResponse,
  openingExplorerCooldownRemaining,
  validateLichessToken,
} from '../dist/opening-explorer-api.js';

const token = 'abc_12345_demoToken';
const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const moves = ['e2e4', 'e7e5', 'g1f3', 'b8c6'];
const payload = {
  opening: { name: 'Italian Game', eco: 'C50' },
  white: 1200, draws: 800, black: 1000,
  moves: [
    { uci: 'f1c4', san: 'Bc4', averageRating: 2050, white: 500, draws: 200, black: 300 },
    { uci: 'f1b5', san: 'Bb5', averageRating: 2100, white: 300, draws: 250, black: 450 },
  ],
};

test('builds official Lichess Explorer URLs with a legal UCI path', () => {
  const masters = new URL(buildOpeningExplorerUrl({ source: 'masters', fen, moves }));
  assert.equal(masters.origin, LICHESS_EXPLORER_BASE);
  assert.equal(masters.pathname, '/masters');
  assert.equal(masters.searchParams.get('fen'), fen);
  assert.equal(masters.searchParams.get('play'), moves.join(','));
  assert.equal(masters.searchParams.get('moves'), '10');
  assert.equal(masters.searchParams.get('topGames'), '0');

  const lichess = new URL(buildOpeningExplorerUrl({
    source: 'lichess', fen, moves, ratings: [1800, 2000], speeds: ['blitz', 'rapid'],
  }));
  assert.equal(lichess.pathname, '/lichess');
  assert.equal(lichess.searchParams.get('ratings'), '1800,2000');
  assert.equal(lichess.searchParams.get('speeds'), 'blitz,rapid');
  assert.equal(lichess.searchParams.get('recentGames'), '0');
});

test('rejects invalid sources, FENs, UCI moves and malformed tokens', () => {
  assert.throws(() => buildOpeningExplorerUrl({ source: 'player', fen, moves }), /Masters or Lichess/);
  assert.throws(() => buildOpeningExplorerUrl({ source: 'masters', fen: '', moves }), /FEN/);
  assert.throws(() => buildOpeningExplorerUrl({ source: 'masters', fen, moves: ['e2e5'] }), /invalid UCI/);
  assert.equal(validateLichessToken('short'), null);
  assert.equal(validateLichessToken('abc_12345_demoToken'), token);
  assert.equal(validateLichessToken('bad token'), null);
  assert.equal(validateLichessToken('x'.repeat(513)), null);
});

test('normalizes totals, candidate move scores and optional opening names', () => {
  const result = normalizeOpeningExplorerResponse(payload, 'masters');
  assert.equal(result.total, 3000);
  assert.equal(result.opening.name, 'Italian Game');
  assert.equal(result.opening.eco, 'C50');
  assert.equal(result.whiteScorePercent, 53.333333333333336);
  assert.equal(result.moves[0].games, 1000);
  assert.equal(result.moves[0].whiteScorePercent, 60);
  assert.equal(result.moves[1].blackScorePercent, 63.888888888888886);
});

test('rejects malformed response totals instead of displaying fabricated stats', () => {
  assert.throws(() => normalizeOpeningExplorerResponse({ white: -1, draws: 0, black: 0 }), /Invalid opening/);
  assert.throws(() => normalizeOpeningExplorerResponse(null), /not a JSON object/);
});

test('sends the token only in the Authorization header and caches successful responses', async () => {
  clearOpeningExplorerCache();
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push({ url, options });
    return { ok: true, status: 200, json: async () => payload };
  };
  const first = await fetchOpeningExplorer({ source: 'masters', fen, moves, token, fetcher, now: 1000 });
  assert.equal(first.cached, false);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.headers.Authorization, 'Bearer ' + token);
  assert.equal(calls[0].url.includes(token), false);
  const second = await fetchOpeningExplorer({
    source: 'masters', fen, moves, token, fetcher: async () => { throw new Error('must use cache'); }, now: 2000,
  });
  assert.equal(second.cached, true);
  assert.equal(second.total, 3000);
  assert.equal(calls.length, 1);
  assert.equal(OPENING_EXPLORER_CACHE_KEY.includes('token'), false);
});

test('serializes live requests and imposes a 60-second cooldown after HTTP 429', async () => {
  clearOpeningExplorerCache();
  let release;
  let entered = false;
  const slow = fetchOpeningExplorer({
    source: 'masters', fen, moves, token, now: 10_000,
    fetcher: async () => {
      entered = true;
      await new Promise(resolve => { release = resolve; });
      return { ok: true, status: 200, json: async () => payload };
    },
  });
  while (!entered) await new Promise(resolve => setTimeout(resolve, 0));
  await assert.rejects(
    fetchOpeningExplorer({ source: 'lichess', fen, moves, token, now: 10_000, fetcher: async () => ({}) }),
    /already running/,
  );
  release();
  await slow;

  clearOpeningExplorerCache();
  await assert.rejects(
    fetchOpeningExplorer({
      source: 'masters', fen: fen.replace(' - 0 1', ' - 1 1'), moves, token, now: 20_000,
      fetcher: async () => ({ ok: false, status: 429 }),
    }),
    /wait at least 60 seconds/,
  );
  assert.equal(openingExplorerCooldownRemaining(20_000), 60_000);
  await assert.rejects(
    fetchOpeningExplorer({
      source: 'lichess', fen, moves, token, now: 79_999, fetcher: async () => { throw new Error('must not retry'); },
    }),
    /wait 1 seconds/,
  );
});

test('reports invalid credentials and server errors clearly', async () => {
  await assert.rejects(
    fetchOpeningExplorer({ source: 'masters', fen, moves, token, fetcher: async () => ({ ok: false, status: 401 }) }),
    /rejected this token/,
  );
  await assert.rejects(
    fetchOpeningExplorer({ source: 'masters', fen, moves, token, fetcher: async () => ({ ok: false, status: 503 }) }),
    /HTTP 503/,
  );
});
