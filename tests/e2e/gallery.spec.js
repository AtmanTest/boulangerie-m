// tests/e2e/gallery.spec.js — picker de galerie admin (GALLERY-01 → GALLERY-02)
const { test, expect } = require('@playwright/test');

async function unlock(page) {
  await page.goto('/admin.html');
  if (await page.locator('#lock').isHidden()) return; // session déjà déverrouillée (reload)
  for (let i = 0; i < 3; i++) {
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    try {
      await expect(page.locator('#lock')).toBeHidden({ timeout: 3000 });
      return;
    } catch (e) { /* race d'hydratation : on réessaie */ }
  }
  await page.evaluate(() => document.querySelector('#lock button').click());
  await expect(page.locator('#lock')).toBeHidden({ timeout: 5000 });
}

test.describe('Galerie (picker admin)', () => {
  test('GALLERY-01 sélection cochée puis OK valide', async ({ page }) => {
    await unlock(page);
    await page.click('#gal-open-0');
    await expect(page.locator('#gal-modal')).toBeVisible();
    const items = page.locator('.gal-item');
    expect(await items.count()).toBeGreaterThanOrEqual(25);
    await items.nth(0).click();
    await expect(items.nth(0)).toHaveClass(/sel/);
    await items.nth(1).click();
    await items.nth(2).click();
    await expect(page.locator('.gal-item.sel')).toHaveCount(3);
    await page.click('#gal-ok');
    await expect(page.locator('#gal-modal')).toBeHidden();
    const photos = await page.evaluate(() => JSON.parse(localStorage.getItem('atelier-m:photos:v1') || '[]'));
    expect(photos).toHaveLength(3);
    expect(photos.every((p) => p.startsWith('media/photos/'))).toBe(true);
    await expect(page.locator('#ph-img-0')).toHaveAttribute('src', /^media\/photos\//);
  });

  test('GALLERY-02 défilement + plafond 3 + annulation', async ({ page }) => {
    await unlock(page);
    await page.click('#gal-open-0');
    const grid = page.locator('#gal-grid');
    const scrollable = await grid.evaluate((el) => el.scrollHeight > el.clientHeight);
    expect(scrollable).toBe(true);
    await grid.evaluate((el) => { el.scrollTop = 300; });
    expect(await grid.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    const items = page.locator('.gal-item');
    for (let i = 0; i < 4; i++) await items.nth(i).click();
    await expect(page.locator('.gal-item.sel')).toHaveCount(3);
    await page.click('#gal-cancel');
    await expect(page.locator('#gal-modal')).toBeHidden();
    const photos = await page.evaluate(() => localStorage.getItem('atelier-m:photos:v1'));
    expect(photos === null || photos === '[]').toBe(true);
  });
});
