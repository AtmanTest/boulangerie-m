// tests/e2e/etiquettes.spec.js — étiquettes 85×55 mm (LABEL-01 → LABEL-05, ADMIN-06 → ADMIN-08)
const { test, expect } = require('@playwright/test');

const MM = 96 / 25.4; // px par mm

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

test.describe('Étiquettes', () => {
  test.beforeEach(async ({ page }) => { await unlock(page); });

  test('ADMIN-06 aperçu aux dimensions 85×55 mm', async ({ page }) => {
    const box = await page.locator('#label-preview .label').boundingBox();
    expect(Math.abs(box.width - 85 * MM)).toBeLessThan(4);
    expect(Math.abs(box.height - 55 * MM)).toBeLessThan(4);
  });

  test('ADMIN-07 bascule logo en cercle', async ({ page }) => {
    await page.click('#btn-cercle');
    await expect(page.locator('#label-preview .l-head.cercle')).toBeVisible();
    await page.click('#btn-cercle');
    await expect(page.locator('#label-preview .l-head.cercle')).toHaveCount(0);
  });

  test('ADMIN-08 le logo ne chevauche jamais le texte', async ({ page }) => {
    for (const m of ['m1', 'm2', 'm3']) {
      await page.click(`.pill[data-model="${m}"]`);
      const lab = await page.locator('#label-preview .label').boundingBox();
      const head = await page.locator('#label-preview .l-head').boundingBox();
      const name = await page.locator('#label-preview .l-name').boundingBox();
      expect(name.x + name.width).toBeLessThanOrEqual(lab.x + lab.width + 1);
      expect(head.x).toBeLessThanOrEqual(lab.x + lab.width);
      if (m === 'm1') expect(head.y).toBeLessThan(lab.y + 20);
      else expect(head.y + head.height).toBeGreaterThan(lab.y + lab.height - 25);
    }
  });

  test('COMP-03 structure des 3 modèles', async ({ page }) => {
    for (const m of ['m1', 'm2', 'm3']) {
      await page.click(`.pill[data-model="${m}"]`);
      for (const sel of ['.l-name', '.l-rule', '.l-ing', '.l-price', '.l-all', '.l-head']) {
        await expect(page.locator(`#label-preview ${sel}`)).toHaveCount(1);
      }
      await expect(page.locator('#label-preview .l-all')).toContainText(/^Allergènes/);
    }
    await page.click('.pill[data-model="m2"]');
    expect(['left', 'start']).toContain(await page.locator('#label-preview .l-name').evaluate((e) => getComputedStyle(e).textAlign));
  });

  test('LABEL-06 noms longs : ni le logo ni le filet ne sont touchés', async ({ page }) => {
    await unlock(page);
    await page.evaluate(() => window.Store.upsert({ id: 'long-name', name: 'LE JARDIN GOURMAND VERSION CHOCOLAT TEST', cat: 'entremets', ing: 'x', price: '1 €', allerg: [], badge: null }));
    await page.reload();
    await unlock(page);
    for (const id of ['fraisier', 'finger-cafe-noisette', 'cheesecake-speculoos', 'long-name']) {
      await page.selectOption('#label-product', id);
      for (const m of ['m1', 'm2', 'm3']) {
        await page.click(`.pill[data-model="${m}"]`);
        const boxes = await page.evaluate(() => {
          const l = document.querySelector('#label-preview .label');
          const box = (sel) => { const e = l.querySelector(sel); return e ? e.getBoundingClientRect() : null; };
          const ink = (sel) => {
            const e = l.querySelector(sel);
            const r = document.createRange(); r.selectNodeContents(e);
            return r.getBoundingClientRect();
          };
          return { name: box('.l-name'), nameInk: ink('.l-name'), rule: box('.l-rule'), head: box('.l-head'), price: box('.l-price') };
        });
        expect(boxes.name.bottom, id + ' ' + m + ' filet').toBeLessThanOrEqual(boxes.rule.top - 1);
        if (m === 'm1') expect(boxes.nameInk.right, id + ' m1 logo').toBeLessThanOrEqual(boxes.head.left - 2);
        if (m === 'm2') expect(boxes.nameInk.right, id + ' m2 prix').toBeLessThanOrEqual(boxes.price.left - 2);
      }
    }
    await page.evaluate(() => window.Store.remove('long-name'));
  });

  test('LABEL-05 zone d\'impression construite (pas de page blanche)', async ({ page }) => {
    // on déclenche la construction sans imprimir : window.print stubbé
    await page.evaluate(() => { window.print = () => { window.__printed = true; }; });
    await page.click('#btn-print-board');
    await page.waitForTimeout(300);
    const boards = await page.locator('#print-zone .board').count();
    const total = await page.evaluate(() => window.Store.all().length);
    expect(boards).toBe(Math.ceil(total / 10));
    const labels = await page.locator('#print-zone .label').count();
    expect(labels).toBe(total);
  });
});
