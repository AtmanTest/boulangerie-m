// tests/e2e/integrations.spec.js — intégrations localStorage ⇄ pages (INTEG-01 → INTEG-05, API)
const { test, expect } = require('@playwright/test');

test.describe('Intégrations & API', () => {
  test('INTEG-01 ajout admin ⇄ carte publique', async ({ page }) => {
    await page.goto('/index.html');
    await page.waitForFunction(() => window.Store && typeof window.Store.upsert === 'function', { timeout: 10000 });
    const n = await page.evaluate(() => {
      window.Store.upsert({ id: 'integ-1', name: 'TEST INTEG', cat: 'entremets', ing: 'x', price: '1 €', allerg: [], badge: null });
      return window.Store.all().length;
    });
    await page.goto('/carte.html');
    await expect(page.locator('#carte-grid .pcard')).toHaveCount(n);
    await page.evaluate(() => window.Store.remove('integ-1'));
    await page.reload();
    await expect(page.locator('#carte-grid .pcard')).toHaveCount(n - 1);
  });

  test('INTEG-02 config stats ⇄ accueil', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => {
      localStorage.setItem('atelier-m:config:v1', JSON.stringify({
        stats: [{ value: '77', suffix: '', label: 'recettes de test' }, {}, {}, {}]
      }));
    });
    await page.reload();
    await expect(page.locator('#s1v')).toHaveText('77');
    await expect(page.locator('#s1l')).toHaveText('recettes de test');
    await page.evaluate(() => localStorage.removeItem('atelier-m:config:v1'));
  });

  test('INTEG-03 photos perso ⇄ section maison', async ({ page }) => {
    await page.goto('/index.html');
    const px = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwcJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPDs0NDP/wAALCAABAAEBAREA/8QAFAABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AmgAA//9k=';
    await page.evaluate((p) => localStorage.setItem('atelier-m:photos:v1', JSON.stringify([p, p, p])), px);
    await page.reload();
    const srcs = await page.locator('#maison .photo-tile img').evaluateAll((els) => els.map((e) => e.getAttribute('src')));
    expect(srcs.filter((s) => s.startsWith('data:')).length).toBe(3);
    await page.evaluate(() => localStorage.removeItem('atelier-m:photos:v1'));
  });

  test('INTEG-04 avis personnalisés ⇄ mur des gourmands', async ({ page }) => {
    await page.goto('/index.html');
    await page.evaluate(() => localStorage.setItem('atelier-m:reviews:v1', JSON.stringify([
      { id: 'x1', name: 'Test Un', date: '01/01/2026', stars: 5, text: 'Court.', photos: [] },
      { id: 'x2', name: 'Test Deux', date: '02/01/2026', stars: 4, text: 'Long. '.repeat(60), photos: [] }
    ])));
    await page.reload();
    await expect(page.locator('#review-grid .review-card')).toHaveCount(2);
    await expect(page.locator('.review-more')).toHaveCount(1);
    await page.evaluate(() => localStorage.removeItem('atelier-m:reviews:v1'));
  });

  test('API-01/03/04/05 contrat du Store', async ({ page }) => {
    await page.goto('/index.html');
    const out = await page.evaluate(() => {
      const list = window.Store.all();
      const schemaOk = list.every((p) => p.id && p.name && p.cat && typeof p.price === 'string' && Array.isArray(p.allerg));
      const data = JSON.parse(window.Store.exportJSON());
      const exportOk = data.app === 'atelier-m' && data.version >= 2 && Array.isArray(data.produits);
      let threw = 0;
      try { window.Store.importJSON('{corrompu'); } catch (e) { threw++; }
      try { window.Store.importJSON('{"produits":[]}'); } catch (e) { threw++; }
      return {
        schemaOk, exportOk, threw,
        slug: window.Store.slugify('Tarte Fraise !', []),
        cat: window.Store.catLabel('partager'),
        badge: window.Store.badgeLabel('best')
      };
    });
    expect(out.schemaOk).toBe(true);
    expect(out.exportOk).toBe(true);
    expect(out.threw).toBe(2);
    expect(out.slug).toBe('tarte-fraise');
    expect(out.cat).toBe('À partager · 25 cm');
    expect(out.badge).toBe('Best-seller');
  });

  test('INTEG-05 mentions légales', async ({ page }) => {
    await page.goto('/mentions-legales.html');
    await expect(page).toHaveTitle(/Mentions/);
    await expect(page.locator('#allergenes')).toBeVisible();
  });
});
