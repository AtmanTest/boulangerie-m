// tests/e2e/logo.spec.js — régression logos vectoriels (LOGO-01 → LOGO-04)
// Historique : le xmlns de logo.svg avait été corrompu → SVG invalide →
// logos invisibles sur la vitrine, l'admin et les étiquettes. Ces tests
// verrouillent le namespace SVG, le décodage et le rendu réel.
const { test, expect } = require('@playwright/test');

test.describe('Logos', () => {
  test('LOGO-01 logo.svg : namespace SVG valide + décodage', async ({ page }) => {
    await page.goto('/index.html');
    const res = await page.evaluate(async () => {
      const txt = await (await fetch('../assets/img/logo.svg')).text();
      const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
      const err = doc.querySelector('parsererror');
      const decoded = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => resolve({ w: 0, h: 0 });
        img.src = '../assets/img/logo.svg';
      });
      return { ns: doc.documentElement.namespaceURI, parseError: !!err, decoded };
    });
    expect(res.ns).toBe('http://www.w3.org/2000/svg');
    expect(res.parseError).toBe(false);
    expect(res.decoded.w).toBeGreaterThan(0);
  });

  test('LOGO-02 vitrine : logo du footer rendu', async ({ page }) => {
    await page.goto('/index.html');
    const img = page.locator('.foot-logo');
    await expect(img).toHaveAttribute('src', /logo\.svg(\?.*)?$/);
    const box = await img.boundingBox();
    expect(box.width).toBeGreaterThan(40);
    const ok = await img.evaluate((el) => el.complete && el.naturalWidth > 0);
    expect(ok).toBe(true);
  });

  test('LOGO-03 admin : étiquettes — logo rendu à la bonne taille', async ({ page }) => {
    await page.goto('/admin.html');
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    await expect(page.locator('#lock')).toBeHidden();
    for (const cercle of [false, true]) {
      if (cercle) await page.click('#btn-cercle');
      const img = page.locator('#label-preview .l-head img');
      await expect(img).toBeVisible();
      const ok = await img.evaluate((el) => el.complete && el.naturalWidth > 0);
      expect(ok).toBe(true);
      const h = (await img.boundingBox()).height;
      expect(Math.abs(h - (cercle ? 10.6 : 10) * 96 / 25.4)).toBeLessThan(4);
    }
  });

  test('LOGO-04 admin : logo du verrou rendu', async ({ page }) => {
    await page.goto('/admin.html');
    const img = page.locator('#lock img');
    await expect(img).toHaveAttribute('src', /logo\.svg(\?.*)?$/);
    const ok = await img.evaluate((el) => el.complete && el.naturalWidth > 0);
    expect(ok).toBe(true);
  });
});
