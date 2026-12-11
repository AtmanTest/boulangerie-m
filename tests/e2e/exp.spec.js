// tests/e2e/exp.spec.js — sauvegarde complète v2 (EXP-01 → EXP-02)
const { test, expect } = require('@playwright/test');

test.describe('Sauvegarde complète', () => {
  test('EXP-01 export/import v2 préserve tout', async ({ page }) => {
    await page.goto('/index.html');
    const out = await page.evaluate(() => {
      window.Store.upsert({ id: 'exp-mark', name: 'EXP MARK', cat: 'entremets', ing: 'x', price: '1 €', allerg: [], badge: null });
      const cfg = JSON.parse(localStorage.getItem('atelier-m:config:v1') || '{}');
      cfg.content = { 'h-title': 'TITRE EXP' }; cfg.updatedAt = 123;
      localStorage.setItem('atelier-m:config:v1', JSON.stringify(cfg));
      localStorage.setItem('atelier-m:photos:v1', JSON.stringify(['data:image/jpeg;base64,AAAA']));
      localStorage.setItem('atelier-m:reviews:v1', JSON.stringify([{ id: 'x9', name: 'EXP REV', date: '01/01/2026', stars: 5, text: 'y', photos: [] }]));
      const json = window.Store.exportJSON();
      const parsed = JSON.parse(json);
      ['atelier-m:produits:v1', 'atelier-m:config:v1', 'atelier-m:photos:v1', 'atelier-m:reviews:v1'].forEach((k) => localStorage.removeItem(k));
      window.Store.importJSON(json);
      return {
        version: parsed.version,
        titre: JSON.parse(localStorage.getItem('atelier-m:config:v1')).content['h-title'],
        produits: window.Store.all().filter((p) => p.id === 'exp-mark').length,
        photos: JSON.parse(localStorage.getItem('atelier-m:photos:v1')).length,
        reviews: JSON.parse(localStorage.getItem('atelier-m:reviews:v1')).length
      };
    });
    expect(out.version).toBe(2);
    expect(out.titre).toBe('TITRE EXP');
    expect(out.produits).toBe(1);
    expect(out.photos).toBe(1);
    expect(out.reviews).toBe(1);
    await page.evaluate(() => {
      window.Store.remove('exp-mark');
      ['atelier-m:config:v1', 'atelier-m:photos:v1', 'atelier-m:reviews:v1'].forEach((k) => localStorage.removeItem(k));
    });
  });

  test('EXP-02 rétro-compatibilité v1', async ({ page }) => {
    await page.goto('/index.html');
    const n = await page.evaluate(() => {
      const sum = window.Store.importJSON('{"produits":[{"name":"V1 ONLY"}]}');
      const total = window.Store.all().length;
      window.Store.reset();
      return { sum: sum.produits, total };
    });
    expect(n.sum).toBe(1);
    expect(n.total).toBe(1);
  });
});
