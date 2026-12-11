// tests/e2e/responsive.spec.js — objectif 3 : responsive toute application
const { test, expect } = require('@playwright/test');

const PAGES = ['/index.html', '/carte.html', '/mentions-legales.html'];

test.describe('Responsive', () => {
  for (const vp of [{ w: 375, h: 812 }, { w: 768, h: 1024 }]) {
    test(`RESP-01 aucun débordement horizontal à ${vp.w}px`, async ({ page }) => {
      await page.setViewportSize({ width: vp.w, height: vp.h });
      for (const url of PAGES) {
        await page.goto(url);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(over, url).toBeLessThanOrEqual(1);
      }
    });
  }

  test('RESP-02 admin 375px : tableau scrollable, modale adaptée', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/admin.html');
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    await expect(page.locator('#lock')).toBeHidden();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over).toBeLessThanOrEqual(1);
    const scrollable = await page.evaluate(() => {
      const w = document.querySelector('table.prods').parentElement;
      return w.scrollWidth >= w.clientWidth;
    });
    expect(scrollable).toBe(true);
    await page.click('#gal-open-0');
    const box = await page.locator('.gal-box').boundingBox();
    expect(box.width).toBeLessThanOrEqual(375);
  });

  test('RESP-03 mobile : sticky-cta, burger, langue visibles', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/index.html');
    await expect(page.locator('.sticky-cta')).toBeVisible();
    await expect(page.locator('.burger')).toBeVisible();
    await expect(page.locator('.lang-sw')).toBeVisible();
  });
});
