import { test, expect } from '@playwright/test';

async function showReviewSummary(page) {
  const overview = page.locator('#review-overview-link');
  if (await overview.isVisible()) await overview.click();
  await expect(page.locator('#review-summary')).toBeVisible();
}

test('Lichess opening explorer uses OAuth PKCE and queries Masters/rated games, then opens a continuation', async ({ page }) => {
  const explorerRequests = [];
  let authorizationRequest = null;

  await page.route('https://lichess.org/oauth**', async route => {
    const requestUrl = new URL(route.request().url());
    authorizationRequest = requestUrl;
    const redirect = new URL(requestUrl.searchParams.get('redirect_uri'));
    redirect.searchParams.set('code', 'oauth_code_for_test');
    redirect.searchParams.set('state', requestUrl.searchParams.get('state'));
    await route.fulfill({ status: 302, headers: { location: redirect.toString() } });
  });

  await page.route('https://lichess.org/api/token', async route => {
    const request = route.request();
    if (request.method() === 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'POST, DELETE, OPTIONS',
          'access-control-allow-headers': 'authorization, content-type',
        },
      });
      return;
    }
    if (request.method() === 'POST') {
      const body = new URLSearchParams(request.postData() || '');
      expect(body.get('grant_type')).toBe('authorization_code');
      expect(body.get('code')).toBe('oauth_code_for_test');
      expect(body.get('code_verifier')).toBeTruthy();
      expect(body.get('client_id')).toBe('freechessanalysis.vercel.app');
      expect(body.get('redirect_uri')).toMatch(/\/analysis$/);
      await route.fulfill({
        status: 200,
        headers: { 'access-control-allow-origin': '*' },
        contentType: 'application/json',
        body: JSON.stringify({
          token_type: 'Bearer',
          access_token: 'oauth_access_token_for_test',
          expires_in: 31_536_000,
        }),
      });
      return;
    }
    expect(request.method()).toBe('DELETE');
    expect(request.headers().authorization).toBe('Bearer oauth_access_token_for_test');
    await route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
  });

  await page.route('https://explorer.lichess.org/**', async route => {
    const request = route.request();
    if (request.method() === 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET, OPTIONS',
          'access-control-allow-headers': 'authorization',
        },
      });
      return;
    }
    explorerRequests.push({
      url: request.url(),
      authorization: request.headers().authorization,
    });
    await route.fulfill({
      status: 200,
      headers: { 'access-control-allow-origin': '*' },
      contentType: 'application/json',
      body: JSON.stringify({
        opening: { name: 'Italian Game', eco: 'C50' },
        white: 1200,
        draws: 800,
        black: 1000,
        moves: [
          { uci: 'f1c4', san: 'Bc4', averageRating: 2050, white: 500, draws: 200, black: 300 },
          { uci: 'f1b5', san: 'Bb5', averageRating: 2100, white: 300, draws: 250, black: 450 },
        ],
        topGames: [],
        recentGames: [],
      }),
    });
  });

  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#community-consent-decline').click();

  await page.evaluate(async () => {
    const { Engine } = await import('/engine.js');
    const profile = {
      name: 'Lite',
      mode: 'lite',
      version: '19.0.1',
      file: 'stockfish-19-lite-single',
      hash: 24,
      threads: 1,
      identity: 'Stockfish 19 test double',
      native: false,
    };
    Engine.prototype.start = async function() { return profile; };
    Engine.prototype.search = async function(_rootFen, _moves, depth, multiPV, { signal } = {}) {
      signal?.throwIfAborted();
      return {
        best: 'e2e4',
        lines: Array.from({ length: multiPV }, (_, index) => ({
          depth,
          type: 'cp',
          value: 20 - index * 5,
          white: 20 - index * 5,
          pv: [],
        })),
      };
    };
  });

  await page.locator('#language-enter').click();
  await expect(page.locator('#board .square')).toHaveCount(64);
  const pgn = [
    '[Event "Opening Explorer integration"]',
    '[White "White"]',
    '[Black "Black"]',
    '[Result "*"]',
    '',
    '1. e4 e5 2. Nf3 Nc6 *',
  ].join('\n');
  await page.locator('#game-input').fill(pgn);
  await page.locator('#submit').click();
  await expect(page.locator('#report-status')).toContainText(/(?:Review complete|Saved review) · depth 14/, { timeout: 20_000 });
  await page.locator('#tab-lines').click();
  await expect(page.locator('#move-list')).toContainText('Nc6');
  await page.locator('#move-list').getByRole('button', { name: 'Nc6' }).click();
  await page.locator('#tab-report').click();
  await showReviewSummary(page);

  const explorer = page.locator('.opening-external');
  await expect(explorer).toBeVisible();
  await expect(explorer.locator('#opening-explorer-masters')).toBeDisabled();
  await expect(explorer.locator('#opening-explorer-lichess')).toBeDisabled();

  await Promise.all([
    page.waitForURL(url => url.searchParams.has('code') && url.searchParams.has('state')),
    explorer.locator('#opening-explorer-connect').click(),
  ]);
  expect(authorizationRequest).not.toBeNull();
  expect(authorizationRequest.searchParams.get('code_challenge_method')).toBe('S256');
  expect(authorizationRequest.searchParams.get('scope')).toBeNull();
  expect(authorizationRequest.searchParams.get('state')).toBeTruthy();
  expect(authorizationRequest.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]+$/);
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem('move-by-move/lichess-opening-explorer-token/v1')
  )).toBe('oauth_access_token_for_test');
  await expect(page).toHaveURL(/\/analysis$/);

  // The OAuth redirect reloads the document, so reapply the engine test double.
  await page.evaluate(async () => {
    const { Engine } = await import('/engine.js');
    const profile = {
      name: 'Lite',
      mode: 'lite',
      version: '19.0.1',
      file: 'stockfish-19-lite-single',
      hash: 24,
      threads: 1,
      identity: 'Stockfish 19 test double',
      native: false,
    };
    Engine.prototype.start = async function() { return profile; };
    Engine.prototype.search = async function(_rootFen, _moves, depth, multiPV, { signal } = {}) {
      signal?.throwIfAborted();
      return {
        best: 'e2e4',
        lines: Array.from({ length: multiPV }, (_, index) => ({
          depth,
          type: 'cp',
          value: 20 - index * 5,
          white: 20 - index * 5,
          pv: [],
        })),
      };
    };
  });

  await page.locator('#game-input').fill(pgn);
  await page.locator('#submit').click();
  await expect(page.locator('#report-status')).toContainText(/(?:Review complete|Saved review) · depth 14/, { timeout: 20_000 });
  await page.locator('#tab-lines').click();
  await expect(page.locator('#move-list')).toContainText('Nc6');
  await page.locator('#move-list').getByRole('button', { name: 'Nc6' }).click();
  await page.locator('#tab-report').click();
  await showReviewSummary(page);

  const connectedExplorer = page.locator('.opening-external');
  await expect(connectedExplorer.locator('#opening-explorer-masters')).toBeEnabled();
  await expect(connectedExplorer.locator('.opening-explorer-auth-status')).toContainText('connected in this browser');

  await connectedExplorer.locator('#opening-explorer-masters').click();
  await expect(connectedExplorer.locator('.opening-explorer-results')).toContainText('Italian Game');
  await expect(connectedExplorer.locator('.opening-explorer-results')).toContainText('3,000');
  expect(explorerRequests).toHaveLength(1);
  const masterRequest = new URL(explorerRequests[0].url);
  expect(masterRequest.pathname).toBe('/masters');
  expect(masterRequest.searchParams.get('play')).toBe('e2e4,e7e5,g1f3,b8c6');
  expect(masterRequest.searchParams.get('fen')).toContain('rnbqkbnr');
  expect(explorerRequests[0].authorization).toBe('Bearer oauth_access_token_for_test');

  await connectedExplorer.locator('#opening-explorer-lichess').click();
  await expect(connectedExplorer.locator('.opening-explorer-results')).toContainText('Italian Game');
  expect(explorerRequests).toHaveLength(2);
  const lichessRequest = new URL(explorerRequests[1].url);
  expect(lichessRequest.pathname).toBe('/lichess');
  expect(lichessRequest.searchParams.get('variant')).toBe('standard');
  expect(lichessRequest.searchParams.get('topGames')).toBe('0');
  expect(explorerRequests[1].authorization).toBe('Bearer oauth_access_token_for_test');

  await connectedExplorer.locator('.opening-explorer-api-move').getByText('Bc4').click();
  await expect(page.locator('#move-list')).toContainText('Bc4');
  await expect(page.locator('#board [data-square="c4"]')).toHaveClass(/occupied/);

  // The disconnect action revokes the OAuth token and clears local storage.
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem('move-by-move/lichess-opening-explorer-token/v1')
  )).toBe('oauth_access_token_for_test');
  await showReviewSummary(page);
  const authDetails = connectedExplorer.locator('.opening-explorer-auth');
  await authDetails.evaluate(element => {
    element.open = true;
    const button = element.querySelector('#opening-explorer-disconnect');
    if (!(button instanceof HTMLButtonElement) || button.hidden || !button.getClientRects().length) {
      throw new Error('The Lichess disconnect action is not visible after opening account details.');
    }
    button.click();
  });
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem('move-by-move/lichess-opening-explorer-token/v1')
  )).toBeNull();
  await expect(connectedExplorer.locator('#opening-explorer-masters')).toBeDisabled();
});
