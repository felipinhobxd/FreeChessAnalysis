import { test, expect } from '@playwright/test';

test('queries Syzygy only on demand and applies a legal tablebase continuation', async ({ page }) => {
  const fen = '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1';
  const requests = [];

  await page.route('https://tablebase.lichess.org/**', async route => {
    requests.push({
      url: route.request().url(),
      method: route.request().method(),
      headers: route.request().headers(),
    });
    await route.fulfill({
      status: 200,
      headers: { 'access-control-allow-origin': '*' },
      contentType: 'application/json',
      body: JSON.stringify({
        category: 'win',
        dtz: 5,
        precise_dtz: 5,
        dtm: 11,
        dtc: null,
        checkmate: false,
        stalemate: false,
        insufficient_material: false,
        moves: [
          {
            uci: 'g5f5',
            san: 'Qf5',
            category: 'loss',
            dtz: -5,
            precise_dtz: -5,
            dtm: -10,
            zeroing: false,
            conversion: false,
            checkmate: false,
            stalemate: false,
          },
        ],
      }),
    });
  });

  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('en');
  await page.locator('#community-consent-decline').click();
  await page.locator('#language-enter').click();
  await page.evaluate(position => {
    location.hash = new URLSearchParams({ fen: position }).toString();
  }, fen);
  await expect(page.locator('#board .square')).toHaveCount(64);
  await page.locator('#tab-report').click();

  const panel = page.locator('#syzygy-panel');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Syzygy tablebases');
  await expect(panel).toContainText('Pieces in position: 3');
  expect(requests).toHaveLength(0);

  await panel.locator('#syzygy-lookup').click();
  await expect(panel).toContainText('Forced win for the side to move');
  await expect(panel).toContainText('DTZ (plies):');
  await expect(panel).toContainText('DTM (plies):');
  await expect(panel.locator('.syzygy-move')).toContainText('Qf5');
  expect(requests).toHaveLength(1);
  expect(requests[0].method).toBe('GET');
  expect(requests[0].headers.authorization).toBeUndefined();
  const tablebaseUrl = new URL(requests[0].url);
  expect(tablebaseUrl.origin).toBe('https://tablebase.lichess.org');
  expect(tablebaseUrl.pathname).toBe('/standard');
  expect(tablebaseUrl.searchParams.get('fen')).toBe(fen.replace(/ /g, '_'));

  await expect(panel.locator('.syzygy-stockfish')).toContainText('Stockfish has not analyzed this position yet.');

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
      const candidates = ['g5f5', 'g5g7', 'g5h5'];
      return {
        best: 'g5f5',
        lines: Array.from({ length: multiPV }, (_, index) => ({
          depth,
          type: 'cp',
          value: 250 - index * 15,
          white: 250 - index * 15,
          pv: [candidates[index] || 'g5f5'],
        })),
      };
    };
  });

  await panel.locator('.syzygy-stockfish-open').click();
  await expect(page.locator('#tab-lines')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#pv-lines .pv')).toHaveCount(3);
  await page.locator('#tab-report').click();
  await expect(panel.locator('.syzygy-stockfish')).toContainText('Stockfish best move:');
  await expect(panel.locator('.syzygy-stockfish')).toContainText('Qf5');
  await expect(panel.locator('.syzygy-stockfish')).toContainText(/Depth: [0-9]+/);
  await expect(panel.locator('.syzygy-stockfish')).toContainText('Stockfish and Syzygy agree on the same best move.');

  await panel.locator('.syzygy-move').first().click();
  await expect(page.locator('#board [data-square="f5"]')).toHaveClass(/occupied/);
  await expect(page.locator('#board [data-square="g5"]')).not.toHaveClass(/occupied/);
  expect(requests).toHaveLength(1);
});
