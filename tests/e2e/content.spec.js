// tests/e2e/content.spec.js — contenu éditable & stress (CONTENT-01 → CONTENT-03)
const { test, expect } = require('@playwright/test');

const K_CFG = 'atelier-m:config:v1';

async function setConfig(page, mutate) {
  await page.evaluate(([k, fnSrc]) => {
    const cfg = JSON.parse(localStorage.getItem(k) || '{}');
    // eslint-disable-next-line no-new-func
    const fn = new Function('cfg', fnSrc);
    fn(cfg);
    localStorage.setItem(k, JSON.stringify(cfg));
  }, [K_CFG, mutate.toString().replace(/^\s*\(?\s*cfg\s*=>\s*/, '').replace(/\)\s*$/, '')]);
}

test.describe('Contenu & stress', () => {
  test('CONTENT-01 override appliqué, HTML échappé, pas de débordement', async ({ page }) => {
    await page.goto('/index.html');
    await setConfig(page, (cfg) => {
      cfg.content = Object.assign(cfg.content || {}, { 'h-title': 'TITRE <b>test</b> ✓ «»', 'st-title': 'SUIVI SPÉCIAL' });
      cfg.updatedAt = Date.now();
    });
    await page.reload();
    const h1 = page.locator('h1[data-edit]');
    await expect(h1).toHaveText('TITRE <b>test</b> ✓ «»');
    await expect(page.locator('[data-edit="st-title"]')).toHaveText('SUIVI SPÉCIAL');
    const overflow = await h1.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
    const global = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(global).toBeLessThanOrEqual(1);
  });

  test('CONTENT-02 stress : 27 champs caractères spéciaux puis défauts restaurés', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => {
      const bad = '«<>"\'&🥐 éèê ç—/\\%s☕🔌🪑' + ' '.repeat(80);
      const cfg = JSON.parse(localStorage.getItem('atelier-m:config:v1') || '{}');
      cfg.content = {};
      Object.keys(window.CONTENT_DEFAULTS).forEach((k) => { cfg.content[k] = bad; });
      cfg.updatedAt = Date.now() + 1;
      localStorage.setItem('atelier-m:config:v1', JSON.stringify(cfg));
    });
    await page.reload();
    const keys = await page.evaluate(() => Object.keys(window.CONTENT_DEFAULTS));
    expect(keys.length).toBeGreaterThanOrEqual(27);
    for (const k of keys) {
      const el = page.locator(`[data-edit="${k}"]`);
      await expect(el).toHaveCount(1);
      await expect(el.first()).toHaveText(/«<>/);
      const over = await el.first().evaluate((e) => e.scrollWidth - e.clientWidth);
      expect(over).toBeLessThanOrEqual(4);
    }
    const global = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(global).toBeLessThanOrEqual(1);
    // nettoyage → défauts
    await page.evaluate(() => {
      const cfg = JSON.parse(localStorage.getItem('atelier-m:config:v1'));
      cfg.content = {}; cfg.updatedAt = Date.now() + 2;
      localStorage.setItem('atelier-m:config:v1', JSON.stringify(cfg));
    });
    await page.reload();
    await expect(page.locator('h1[data-edit]')).toContainText('four qui');
  });

  test('CONTENT-03 refresh auto au retour sur la vitrine', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => {
      const cfg = JSON.parse(localStorage.getItem('atelier-m:config:v1') || '{}');
      cfg.content = Object.assign(cfg.content || {}, { 'co-title': 'TITRE AUTO-REFRESH' });
      cfg.updatedAt = (cfg.updatedAt || 0) + 7;
      localStorage.setItem('atelier-m:config:v1', JSON.stringify(cfg));
    });
    const detected = await page.evaluate(() => window.ATELIER_REFRESH.check());
    expect(detected).toBe(true);
    await page.waitForLoadState('load');
    await expect(page.locator('[data-edit="co-title"]')).toHaveText('TITRE AUTO-REFRESH');
  });
});
