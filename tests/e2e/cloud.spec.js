// tests/e2e/cloud.spec.js — couche base de données cloud (CLOUD-01/02)
const { test, expect } = require('@playwright/test');

async function unlock(page) {
  await page.goto('/admin.html');
  if (await page.locator('#lock').isHidden()) return;
  for (let i = 0; i < 3; i++) {
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    try { await expect(page.locator('#lock')).toBeHidden({ timeout: 3000 }); return; } catch (e) {}
  }
  await page.evaluate(() => document.querySelector('#lock button').click());
  await expect(page.locator('#lock')).toBeHidden({ timeout: 5000 });
}

test.describe('Base de données cloud', () => {
  test('CLOUD-01 chip + config provider sans crash', async ({ page }) => {
    await page.goto('/admin.html');
    await page.evaluate(() => localStorage.setItem('atelier-m:cloud:v1', JSON.stringify({ provider: 'local', url: '', key: '' })));
    await page.reload();
    await unlock(page);
    const chip = page.locator('#cloud-chip');
    await expect(chip).toContainText(/désactivé/i);
    await expect(chip).toHaveAttribute('data-state', 'off');
    // ouvrir le panneau cloud (détails replié par défaut)
    const open = await page.locator('#cloud-details').getAttribute('open');
    if (open === null) await page.click('#cloud-details summary');
    await page.selectOption('#cl-prov', 'supabase');
    await page.fill('#cl-url', 'https://invalid.test');
    await page.click('#cl-save');
    await expect(chip).toContainText(/injoignable|⚠️/i, { timeout: 8000 });
    await page.selectOption('#cl-prov', 'local');
    await page.click('#cl-save');
    await expect(chip).toContainText(/désactivé/i);
  });

  test('CLOUD-02 snapshot ⇄ hydratation fidèle', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForFunction(() => window.Store && window.Store.snapshot);
    const round = await page.evaluate(() => {
      const snap = window.Store.snapshot();
      const before = JSON.stringify(snap);
      window.Store.hydrate(JSON.parse(before));
      return JSON.stringify(window.Store.snapshot()) === before;
    });
    expect(round).toBe(true);
  });
});
