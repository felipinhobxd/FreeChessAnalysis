import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LICHESS_EXPLORER_BASE,
  LICHESS_OAUTH_SESSION_KEY,
  createLichessOAuthAuthorizationUrl,
  exchangeLichessOAuthCode,
  revokeLichessOAuthToken,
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
  assert.throws(() => buildOpeningExplorerUrl({ source: 'masters', fen, moves: ['e2e'] }), /invalid UCI/);
  assert.equal(validateLichessToken('short'), 'short');
  assert.equal(validateLichessToken('abc_12345_demoToken'), token);
  assert.equal(validateLichessToken('bad token'), null);
  assert.equal(validateLichessToken('x'.repeat(4097)), null);
});

test('normalizes totals, candidate move scores and optional opening names', () => {
  const result = normalizeOpeningExplorerResponse(payload, 'masters');
  assert.equal(result.total, 3000);
  assert.equal(result.opening.name, 'Italian Game');
  assert.equal(result.opening.eco, 'C50');
  assert.equal(result.whiteScorePercent, 53.333333333333336);
  assert.equal(result.moves[0].games, 1000);
  assert.equal(result.moves[0].whiteScorePercent, 60);
  assert.ok(Math.abs(result.moves[1].blackScorePercent - 57.5) < 1e-9);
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
  let responseTime = 20_000;
  await assert.rejects(
    fetchOpeningExplorer({
      source: 'masters', fen: fen.replace(' - 0 1', ' - 1 1'), moves, token, now: 10_000,
      clock: () => responseTime,
      fetcher: async () => {
        responseTime = 30_000;
        return { ok: false, status: 429 };
      },
    }),
    /Wait at least 60 seconds/,
  );
  assert.equal(openingExplorerCooldownRemaining(responseTime), 60_000);
  await assert.rejects(
    fetchOpeningExplorer({
      source: 'lichess', fen, moves, token, now: 89_999, clock: () => responseTime,
      fetcher: async () => { throw new Error('must not retry'); },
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

test('creates an OAuth authorization URL using PKCE S256, random state and no write scopes', async () => {
  const values = new Map();
  const store = { setItem: (key, value) => values.set(key, value), getItem: key => values.get(key) };
  const url = new URL(await createLichessOAuthAuthorizationUrl({
    redirectUri: 'https://freechessanalysis.vercel.app/analysis',
    sessionStorage: store,
  }));
  const saved = JSON.parse(values.get(LICHESS_OAUTH_SESSION_KEY));
  assert.equal(url.origin, 'https://lichess.org');
  assert.equal(url.pathname, '/oauth');
  assert.equal(url.searchParams.get('response_type'), 'code');
  assert.equal(url.searchParams.get('client_id'), 'freechessanalysis.vercel.app');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://freechessanalysis.vercel.app/analysis');
  assert.equal(url.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(url.searchParams.get('scope'), null);
  assert.equal(saved.state, url.searchParams.get('state'));
  assert.equal(saved.redirectUri, 'https://freechessanalysis.vercel.app/analysis');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(saved.verifier));
  const bytes = new Uint8Array(digest);
  const expected = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  assert.equal(url.searchParams.get('code_challenge'), expected);
  await assert.rejects(createLichessOAuthAuthorizationUrl({ redirectUri: '/relative' }), /absolute redirect URI/);
});

test('exchanges an OAuth authorization code and revokes the token', async () => {
  const calls = [];
  const fetcher = async (url, options) => {
    calls.push({ url, options });
    if (options.method === 'POST') {
      return { ok: true, status: 200, json: async () => ({
        token_type: 'Bearer', access_token: 'oauth_access_token_123', expires_in: 31_536_000,
      }) };
    }
    return { ok: true, status: 204 };
  };
  const result = await exchangeLichessOAuthCode({
    code: 'short_code_123', codeVerifier: 'pkce_verifier_123',
    redirectUri: 'https://freechessanalysis.vercel.app/analysis', fetcher,
  });
  assert.equal(result.accessToken, 'oauth_access_token_123');
  assert.equal(result.expiresIn, 31_536_000);
  assert.equal(calls[0].url, 'https://lichess.org/api/token');
  assert.equal(calls[0].options.method, 'POST');
  assert.equal(calls[0].options.headers['Content-Type'], 'application/x-www-form-urlencoded');
  const post = new URLSearchParams(calls[0].options.body);
  assert.equal(post.get('grant_type'), 'authorization_code');
  assert.equal(post.get('code'), 'short_code_123');
  assert.equal(post.get('code_verifier'), 'pkce_verifier_123');
  assert.equal(post.get('client_id'), 'freechessanalysis.vercel.app');
  await revokeLichessOAuthToken({ token: result.accessToken, fetcher });
  assert.equal(calls[1].url, 'https://lichess.org/api/token');
  assert.equal(calls[1].options.method, 'DELETE');
  assert.equal(calls[1].options.headers.Authorization, 'Bearer oauth_access_token_123');
});

test('rejects invalid OAuth token exchanges', async () => {
  await assert.rejects(
    exchangeLichessOAuthCode({ code: '', codeVerifier: 'v', redirectUri: 'https://example.com', fetcher: async () => ({}) }),
    /authorization code and PKCE verifier/,
  );
  await assert.rejects(
    exchangeLichessOAuthCode({
      code: 'code', codeVerifier: 'v', redirectUri: 'https://example.com',
      fetcher: async () => ({ ok: false, status: 400, json: async () => ({ error: 'invalid_grant' }) }),
    }),
    /invalid_grant/,
  );
  await assert.rejects(
    exchangeLichessOAuthCode({
      code: 'code', codeVerifier: 'v', redirectUri: 'https://example.com',
      fetcher: async () => ({ ok: true, status: 200, json: async () => ({ token_type: 'bearer', access_token: 'bad token' }) }),
    }),
    /invalid access token/,
  );
});
