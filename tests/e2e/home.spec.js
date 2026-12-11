// tests/e2e/home.spec.js — page d'accueil (HOME-01 → HOME-10)
const { test, expect } = require('@playwright/test');

test.describe('Accueil', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/index.html'); });

  test('HOME-01 charge avec le bon titre', async ({ page }) => {
    await expect(page).toHaveTitle(/L'Atelier M/);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('HOME-02 les 4 chiffres s\'animent', async ({ page }) => {
    await page.waitForTimeout(1600);
    for (const id of ['s1v', 's2v', 's3v', 's4v']) {
      await expect(page.locator('#' + id)).toHaveText(/[0-9]/);
    }
  });

  test('HOME-03 la pièce du jour est tirée', async ({ page }) => {
    const t = await page.locator('#mystery-name').textContent();
    expect(t.trim()).not.toBe('…');
    expect(t.trim().length).toBeGreaterThan(2);
  });

  test('HOME-04 six stars produit', async ({ page }) => {
    await expect(page.locator('#stars-grid .pcard')).toHaveCount(6);
  });

  test('HOME-05 trois images de la section maison chargées', async ({ page }) => {
    const imgs = page.locator('#maison .photo-tile img');
    await expect(imgs).toHaveCount(3);
    for (const img of await imgs.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect(img).toBeVisible();
      await expect.poll(async () => img.evaluate((el) => el.complete && el.naturalWidth > 0), { timeout: 8000 }).toBe(true);
    }
  });

  test('HOME-06 six avis Google', async ({ page }) => {
    await expect(page.locator('#review-grid .review-card')).toHaveCount(6);
  });

  test('HOME-07 lire la suite ouvre/ferme', async ({ page }) => {
    const btn = page.locator('.review-more').first();
    await btn.click();
    await expect(page.locator('.review-card p.open')).toHaveCount(1);
    await btn.click();
    await expect(page.locator('.review-card p.open')).toHaveCount(0);
  });

  test('HOME-08 carte à tampons complète', async ({ page }) => {
    await expect(page.locator('.stamp')).toHaveCount(10);
    await expect(page.locator('.stamp').last()).toHaveClass(/free/);
  });

  test('HOME-09 contact cliquable', async ({ page }) => {
    await expect(page.locator('#c-phone')).toHaveAttribute('href', /^tel:/);
    expect((await page.locator('#c-addr1').textContent()).length).toBeGreaterThan(5);
  });

  test('HOME-10 mentions confort', async ({ page }) => {
    expect(await page.locator('.comfort span').count()).toBeGreaterThanOrEqual(3);
  });
});
