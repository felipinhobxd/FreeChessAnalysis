import { test, expect } from '@playwright/test';
import { createArchiveBackup } from '../dist/archive-backup.js';

const PGN = `[Event "Archive tools fixture"]
[Date "2026.11.20"]
[White "Alice"]
[Black "Bob"]
[Opening "French Defense: Tarrasch Variation"]
[ECO "C03"]
[Result "1-0"]

1. e4 e6 2. d4 d5 3. Nd2 Nf6 1-0`;

function sideStats() {
  return {
    decisions: 10, errors: 2, inaccuracies: 1, mistakes: 1, blunders: 0,
    forced: 0, unscored: 0, bestMoves: 6,
    phases: {
      opening: { decisions: 5, errors: 1 },
      middlegame: { decisions: 5, errors: 1 },
      endgame: { decisions: 0, errors: 0 },
    },
  };
}

function savedRecord(id, date, drills = {}, pgn = PGN) {
  const line = { type: 'cp', value: 20, white: 20, depth: 14, pv: ['e2e4'] };
  return {
    id, date, name: 'Alice × Bob', data: { pgn, ply: 0 },
    analysis: {
      version: 2, scoreBoundsVersion: 1, depth: 14,
      positions: Array.from({ length: 7 }, () => ({ lines: [line], best: 'e2e4' })),
    },
    metrics: { version: 1, sides: { w: sideStats(), b: sideStats() } },
    side: 'all', drills, panel: 'report', puzzle: -1,
  };
}

test('archive UI shows history, local opening stats and round-trips a complete backup', async ({ page }) => {
  await page.goto('/analysis');
  await page.locator('#language-select').selectOption('pt-BR');
  await page.locator('#community-consent-decline').click();
  await page.locator('#language-enter').click();
  await expect(page.locator('#language-gate')).toBeHidden();
  const now = Date.now();
  const dueSchedule = {
    version: 1, repetitions: 1, intervalDays: 1, easeFactor: 2.4,
    dueAt: now - 1000, lastReviewedAt: now - 86_400_000, lastQuality: 5,
  };
  const records = [
    savedRecord('a'.repeat(64), 1000, {
      1: { status: 'solved', lives: 3, attempts: 1, answer: 'e2e4', schedule: dueSchedule },
    }),
    savedRecord('b'.repeat(64), 2000, {}, PGN.replace('Nf6 1-0', 'a6 1-0')),
    savedRecord('c'.repeat(64), 3000, {}, PGN.replace('Nf6 1-0', 'h6 1-0')),
    savedRecord('e'.repeat(64), 2000, {}, PGN.replace('Archive tools fixture', 'Duplicate import')),
  ];
  await page.evaluate(async entries => {
    const storage = await import('/study-storage.js');
    for (const entry of entries) await storage.putStudy(entry);
  }, records);

  await page.locator('#nav-library').click();
  await expect(page.locator('#archive')).toBeVisible();
  await expect(page.locator('#archive-stats')).toContainText('1 revisão pendente');
  await expect(page.locator('#archive-list button').filter({ hasText: '1 puzzle para revisar' })).toHaveCount(1);
  await page.locator('#archive-history').click();
  await expect(page.locator('#archive-history-panel')).toBeVisible();
  await expect(page.locator('#archive-history-content')).toContainText('Alice');
  await expect(page.locator('#archive-history-content')).toContainText('3 partidas incluídas · 1');
  await expect(page.locator('#archive-history-content')).toContainText('30');
  await expect(page.locator('#archive-history-content')).toContainText('Evolução mensal');

  await page.locator('#archive-openings').click();
  await expect(page.locator('#archive-openings-panel')).toBeVisible();
  await expect(page.locator('#archive-openings-content')).toContainText('4 partidas identificadas');
  await expect(page.locator('#archive-openings-content')).toContainText('French Defense');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#archive-export').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^move-by-move-backup-\d{4}-\d{2}-\d{2}\.json$/);

  const incoming = {
    id: 'd'.repeat(64), date: 4000, name: 'Import test',
    data: { pgn: '1. d4 d5 *', ply: 0 }, drills: {},
  };
  const backup = createArchiveBackup([incoming]);
  await page.locator('#archive-import-file').setInputFiles({
    name: 'move-by-move-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  });
  await expect.poll(async () => page.evaluate(async () => {
    const storage = await import('/study-storage.js');
    return (await storage.listStudies()).length;
  })).toBe(5);
});
