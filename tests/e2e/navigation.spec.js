// tests/e2e/navigation.spec.js — naviguer sur le site, tester toutes les options
const { test, expect } = require('@playwright/test');

test.describe('Navigation & options', () => {
  test('NAV-01 liens de navigation et ancres (desktop)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/index.html');
    for (const sel of ['a[data-i18n="nav.story"]', 'a[data-i18n="nav.bakes"]', 'a[data-i18n="nav.house"]', 'a[data-i18n="nav.find"]']) {
      await page.click(sel);
      await page.waitForTimeout(150);
    }
    expect(page.url()).toContain('#');
    await page.goto('/carte.html');
    await expect(page.locator('#carte-grid .pcard').first()).toBeVisible();
  });

  test('NAV-02 carte : recherche, pills, compteur', async ({ page }) => {
    await page.goto('/carte.html');
    await page.fill('#q', 'pistache');
    await expect(page.locator('#carte-grid .pcard').first()).toBeVisible();
    expect(await page.locator('#carte-grid .pcard').count()).toBeGreaterThan(0);
    await page.fill('#q', '');
    await page.click('.pill[data-cat="partager"]');
    await expect(page.locator('#carte-grid .pcard').first()).toBeVisible();
    await expect(page.locator('#count-note')).toContainText(String(await page.locator('#carte-grid .pcard').count()));
  });

  test('NAV-03 options vitrine : lire la suite, liens avis Google, badge, fab, sticky mobile', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/index.html');
    const more = page.locator('.review-more').first();
    if (await more.count()) {
      await more.click();
      await expect(more).toHaveText(/Réduire|Show less/);
    }
    const cite = page.locator('.review-card cite').first();
    await expect(cite.locator('a')).toHaveCount(3);
    await expect(cite.locator('a').first()).toHaveAttribute('href', /google/);
    await expect(page.locator('#open-badge')).not.toHaveText('…');
    await page.goto('/carte.html');
    await page.evaluate(() => window.scrollTo(0, 800));
    await expect(page.locator('.home-fab')).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/index.html');
    await expect(page.locator('.sticky-cta')).toBeVisible();
  });

  test('NAV-04 sélecteur de langue présent partout', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const url of ['/index.html', '/carte.html', '/admin.html']) {
      await page.goto(url);
      await expect(page.locator('#lang-sw')).toBeVisible();
    }
  });
});
