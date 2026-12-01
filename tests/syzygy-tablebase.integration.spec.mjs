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

  await panel.locator('.syzygy-move').first().click();
  await expect(page.locator('#board [data-square="f5"]')).toHaveClass(/occupied/);
  await expect(page.locator('#board [data-square="g5"]')).not.toHaveClass(/occupied/);
  expect(requests).toHaveLength(1);
});
