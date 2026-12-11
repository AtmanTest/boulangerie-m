// tests/e2e/carte.spec.js — la carte (CARTE-01 → CARTE-05)
const { test, expect } = require('@playwright/test');

test.describe('Carte', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/carte.html'); });

  test('CARTE-01 toutes les recettes', async ({ page }) => {
    const n = await page.evaluate(() => window.Store.all().length);
    await expect(page.locator('#carte-grid .pcard')).toHaveCount(n);
  });

  test('CARTE-02 recherche en direct', async ({ page }) => {
    await page.fill('#q', 'fraise');
    await page.waitForTimeout(150);
    const cards = page.locator('#carte-grid .pcard');
    const n = await cards.count();
    expect(n).toBeGreaterThan(0);
    for (const c of await cards.all()) {
      expect((await c.textContent()).toLowerCase()).toContain('fraise');
    }
  });

  test('CARTE-03 pills de catégorie', async ({ page }) => {
    const expected = await page.evaluate(() =>
      window.Store.all().filter((p) => p.cat === 'partager').length);
    await page.click('.pill[data-cat="partager"]');
    await expect(page.locator('#carte-grid .pcard')).toHaveCount(expected);
  });

  test('CARTE-04 compteur de résultats', async ({ page }) => {
    await expect(page.locator('#count-note')).toHaveText(/[0-9]+ recette/);
  });

  test('CARTE-05 allergènes affichés', async ({ page }) => {
    await expect(page.locator('#carte-grid .pcard .chips').first()).toBeVisible();
  });
});
