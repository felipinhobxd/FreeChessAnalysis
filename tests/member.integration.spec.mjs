import { expect, test } from '@playwright/test';

test('profile survives a new tab and distinguishes reviewed games', async ({ page, context }) => {
  await context.route('**/auth/v1/user', route => route.fulfill({
    json: { email: 'player@example.test', user_metadata: { display_name: 'Jogador' } },
  }));

  await page.goto('/member#type=magiclink&access_token=test-access&refresh_token=test-refresh');
  await expect(page.locator('#member-name')).toHaveText('Jogador');
  await expect(page).toHaveURL(/\/member\/jogador$/);
  await page.evaluate(async () => {
    const { putStudy } = await import('/study-storage.js');
    await putStudy({ id: 'pending', name: 'Pending game', date: 1, data: { pgn: '1. e4 *' } });
    await putStudy({
      id: 'reviewed', name: 'Reviewed game', date: 2, data: { pgn: '1. d4 *' },
      analysis: { positions: [] }, accuracy: { w: 90, b: 80 },
    });
  });

  const reopened = await context.newPage();
  await reopened.goto('/member/jogador');
  await expect(reopened.locator('#member-name')).toHaveText('Jogador');
  const history = reopened.locator('#member-games');
  await expect(history.locator('a[href="/analysis?study=reviewed"]')).toHaveText('90% / 80%');
  await expect(history.locator('a[href="/analysis?study=pending"]')).toHaveText(/Revisar|Review/);
  await expect(reopened.locator('#member-awards [data-earned="true"]')).toHaveCount(1);
});
