// tests/e2e/admin.spec.js — espace admin (ADMIN-01 → ADMIN-10)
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

test.describe('Admin', () => {
  test('ADMIN-01 verrou : mauvais code refusé, 1234 ouvre', async ({ page }) => {
    await page.goto('/admin.html');
    await expect(page.locator('#lock')).toBeVisible();
    await page.fill('#lock input', '0000');
    await page.click('#lock button');
    await expect(page.locator('#lock')).toBeVisible();
    await expect(page.locator('#lock .err')).toHaveText(/incorrect/i);
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    await expect(page.locator('#lock')).toBeHidden();
  });

  test('ADMIN-02 tableau et KPI alignés', async ({ page }) => {
    await unlock(page);
    const n = await page.evaluate(() => window.Store.all().length);
    await expect(page.locator('#prod-rows tr')).toHaveCount(n);
    await expect(page.locator('#kpi-total')).toHaveText(String(n));
  });

  test('ADMIN-03 ajouter une recette', async ({ page }) => {
    await unlock(page);
    const before = await page.evaluate(() => window.Store.all().length);
    await page.click('#btn-add');
    await page.fill('#f-name', 'TEST E2E');
    await page.fill('#f-price', '1,00 €');
    await page.fill('#f-ing', 'Ingrédients de test.');
    await page.click('#form-save', { force: true });
    await expect(page.locator('#drawer')).not.toHaveClass(/open/, { timeout: 5000 });
    await expect(page.locator('#prod-rows tr')).toHaveCount(before + 1, { timeout: 10000 });
    await expect(page.locator('#kpi-total')).toHaveText(String(before + 1));
    // nettoyage
    await page.evaluate(() => window.Store.remove('test-e2e'));
    await page.reload();
    await unlock(page);
    await expect(page.locator('#prod-rows tr')).toHaveCount(before);
  });

  test('ADMIN-05 suppression avec confirmation annulée', async ({ page }) => {
    await unlock(page);
    await page.evaluate(() => window.Store.upsert({ id: 'test-del', name: 'TEST DEL', cat: 'entremets', ing: 'x', price: '1 €', allerg: [], badge: null }));
    await page.reload(); await unlock(page);
    page.once('dialog', (d) => d.dismiss());
    const row = page.locator('#prod-rows tr', { hasText: 'TEST DEL' });
    await row.locator('[data-del]').click({ force: true });
    await expect(row).toBeVisible(); // toujours là
    page.once('dialog', (d) => d.accept());
    await row.locator('[data-del]').click({ force: true });
    await expect(page.locator('#toast')).toHaveText(/supprimée|deleted/i, { timeout: 5000 });
    await expect(row).toBeHidden({ timeout: 10000 });
  });

  test('ADMIN-11 le verrou redemande le code à chaque chargement', async ({ page }) => {
    await page.goto('/admin.html');
    await expect(page.locator('#lock')).toBeVisible();
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    await expect(page.locator('#lock')).toBeHidden();
    await page.reload();
    await expect(page.locator('#lock')).toBeVisible();
    await expect(page.locator('#lock input')).toBeVisible();
  });

  test('ADMIN-10 reset : double confirmation', async ({ page }) => {
    await unlock(page);
    let dialogs = 0;
    page.on('dialog', (d) => { dialogs++; d.accept(); });
    await page.click('#btn-reset');
    await page.waitForTimeout(300);
    expect(dialogs).toBe(2);
    const n = await page.evaluate(() => window.Store.all().length);
    expect(n).toBe(21);
  });
});
