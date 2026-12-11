// tests/e2e/i18n.spec.js — bascule FR/EN (I18N-01 → I18N-02)
const { test, expect } = require('@playwright/test');

test.describe('i18n', () => {
  test('I18N-01 vitrine EN puis retour FR', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => localStorage.setItem('atelier-m:lang', 'en'));
    await page.reload();
    await expect(page.locator('a[data-i18n="nav.story"]').first()).toHaveText('Our story');
    await expect(page.locator('h1[data-edit]')).toContainText('oven that never sleeps');
    await expect(page.locator('.sticky-cta')).toContainText('☎ Call');
    expect(await page.locator('#stars-grid').textContent()).toMatch(/PISTACHIO TARTLET|EMERALD VELVET/);
    await page.evaluate(() => localStorage.setItem('atelier-m:lang', 'fr'));
    await page.reload();
    await expect(page.locator('a[data-i18n="nav.story"]').first()).toHaveText('Notre histoire');
  });

  test('I18N-02 back-office EN', async ({ page }) => {
    await page.goto('/admin.html');
    await page.evaluate(() => localStorage.setItem('atelier-m:lang', 'en'));
    await page.reload();
    await expect(page.locator('#lock h1')).toHaveText('Admin area');
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    await expect(page.locator('#lock')).toBeHidden();
    await expect(page.locator('th[data-i18n="ad.th1"]')).toHaveText('Recipe');
  });
});
