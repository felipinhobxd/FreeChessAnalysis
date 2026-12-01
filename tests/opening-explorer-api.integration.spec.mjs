import { test, expect } from '@playwright/test';

test('Lichess opening explorer queries Masters and rated games with a local token, then opens a candidate move', async ({ page }) => {
  const requests = [];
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
    requests.push({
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
  await expect(page.locator('#report-status')).toContainText('Review complete · depth 14', { timeout: 20_000 });
  await page.locator('#move-list').getByRole('button', { name: 'Nc6' }).click();
  await page.locator('#tab-report').click();

  const explorer = page.locator('.opening-external');
  await expect(explorer).toBeVisible();
  await expect(explorer.locator('#opening-explorer-masters')).toBeDisabled();
  await expect(explorer.locator('#opening-explorer-lichess')).toBeDisabled();

  await explorer.locator('#opening-explorer-auth').evaluate(element => { element.open = true; });
  await explorer.locator('#opening-explorer-token').fill('demo_token_12345');
  await explorer.getByRole('button', { name: 'Save token in this browser' }).click();
  await expect(explorer.locator('#opening-explorer-masters')).toBeEnabled();
  await expect(explorer.locator('#opening-explorer-auth-status')).toContainText('not sent to the FreeChessAnalysis server');

  await explorer.locator('#opening-explorer-masters').click();
  await expect(explorer.locator('#opening-explorer-results')).toContainText('Italian Game');
  await expect(explorer.locator('#opening-explorer-results')).toContainText('3,000');
  expect(requests).toHaveLength(1);
  const masterRequest = new URL(requests[0].url);
  expect(masterRequest.pathname).toBe('/masters');
  expect(masterRequest.searchParams.get('play')).toBe('e2e4,e7e5,g1f3,b8c6');
  expect(masterRequest.searchParams.get('fen')).toContain('rnbqkbnr');
  expect(requests[0].authorization).toBe('Bearer demo_token_12345');

  await explorer.locator('#opening-explorer-lichess').click();
  await expect(explorer.locator('#opening-explorer-results')).toContainText('Italian Game');
  expect(requests).toHaveLength(2);
  const lichessRequest = new URL(requests[1].url);
  expect(lichessRequest.pathname).toBe('/lichess');
  expect(lichessRequest.searchParams.get('variant')).toBe('standard');
  expect(lichessRequest.searchParams.get('topGames')).toBe('0');

  await explorer.locator('.opening-explorer-api-move').getByText('Bc4').click();
  await expect(page.locator('#move-list')).toContainText('Bc4');
  await expect(page.locator('#board [data-square="c4"]')).toHaveClass(/occupied/);
});
