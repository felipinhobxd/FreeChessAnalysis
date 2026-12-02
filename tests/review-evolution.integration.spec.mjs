import { test, expect } from '@playwright/test';

test('review shows recorded moves separately from engine lines and puts training first', async ({ page }) => {
  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('pt-BR');
  await page.locator('#community-consent-decline').click();
  await page.evaluate(async () => {
    const { Engine } = await import('/engine.js');
    const { Chess } = await import('/vendor/chess.js');
    Engine.prototype.start = async function() {
      return { name: 'Lite', mode: 'lite', version: '19.0.1', file: 'test-engine',
        hash: 24, threads: 1, identity: 'Review evolution test engine', native: false };
    };
    Engine.prototype.search = async function(fen, moves, depth, multiPV, { signal } = {}) {
      signal?.throwIfAborted();
      const board = new Chess(fen);
      for (const command of moves) board.move({ from: command.slice(0, 2), to: command.slice(2, 4), promotion: command[4] });
      const number = Number(board.fen().split(' ')[5]);
      const side = board.turn();
      const legal = board.moves({ verbose: true }).map(m => m.from + m.to + (m.promotion || ''));
      const pinned = number === 8 ? (side === 'w' ? 'd1e2' : 'e4c3') : null;
      const order = legal.includes(pinned) ? [pinned, ...legal.filter(m => m !== pinned)] : legal;
      const white = side === 'b' && [5, 8, 10].includes(number) ? -367 : 5;
      const lines = order.slice(0, multiPV).map((move, index) => ({
        type: 'cp', value: (white - index * 5) * (side === 'w' ? 1 : -1), depth, pv: [move],
      }));
      return { best: order[0], lines };
    };
  });
  await page.locator('#language-enter').click();
  await page.locator('#game-input').fill([
    '[White "felpinhobxd"]',
    '[Black "Fernando210183"]',
    '[TimeControl "600"]',
    '[Result "1-0"]',
    '',
    '1. e4 e5 2. Nf3 Nf6 3. Nc3 Nc6 4. Bb5 Bb4 5. Bxc6 dxc6 6. a3 Bxc3',
    '7. bxc3 {[%clk 0:09:00]} Nxe4 8. d4 {[%clk 0:08:56]} exd4 9. cxd4 Nc3 10. Bg5 f6 11. Qd2 Ne4',
    '12. Qe3 Qe7 13. O-O Bg4 14. Rfe1 Nd2 15. Qxe7# 1-0',
  ].join('\n'));
  await page.locator('#submit').click();
  await expect(page.locator('#report-status')).toContainText('Revisão concluída');
  await expect(page.locator('#class-breakdown .badge svg')).toHaveCount(10);
  const badges = await page.locator('#class-breakdown svg path').evaluateAll(paths => paths.map(p => p.getAttribute('d')));
  expect(new Set(badges).size).toBe(10);
  await expect(page.locator('#key-moments .moment-row')).toHaveCount(3);
  const order = await page.locator('#review-summary').evaluate(el =>
    [...el.querySelectorAll('#class-table, #key-moments, #phase-insights')].map(child => child.id));
  expect(order).toEqual(['class-table', 'key-moments', 'phase-insights']);
  const move = page.locator('#chart-markers').getByRole('button', { name: /^8\. d4 · / });
  await move.click();
  await expect(page.locator('#move-detail')).toContainText('Tempo gasto 4s · Relógio antes do lance 9:00');
  await page.getByRole('button', { name: 'Explicar', exact: true }).click();
  await expect(page.locator('#coach-explanation .coach-line').filter({ hasText: /^Na partida/ }))
    .toContainText('8. d4 exd4 9. cxd4 Nc3');
  await expect(page.locator('#coach-explanation .coach-line').filter({ hasText: /^Resposta possível do motor/ })).toBeVisible();
  await expect(page.locator('#coach-explanation .coach-line').filter({ hasText: /^Melhor linha/ })).toBeVisible();
});
