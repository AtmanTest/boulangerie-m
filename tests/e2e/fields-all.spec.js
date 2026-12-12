// tests/e2e/fields-all.spec.js — TOUS les champs modifiables : édition → vitrine → persistance
const { test, expect } = require('@playwright/test');

async function unlock(page) {
  await page.goto('/admin.html');
  // évite que les sauvegardes de tests ne poussent vers la vraie base cloud
  await page.evaluate(() => localStorage.setItem('atelier-m:cloud:v1', JSON.stringify({ provider: 'local', url: '', key: '' })));
  if (await page.locator('#lock').isHidden()) return;
  for (let i = 0; i < 3; i++) {
    await page.fill('#lock input', '1234');
    await page.click('#lock button');
    try { await expect(page.locator('#lock')).toBeHidden({ timeout: 3000 }); return; } catch (e) {}
  }
  await page.evaluate(() => document.querySelector('#lock button').click());
  await expect(page.locator('#lock')).toBeHidden({ timeout: 5000 });
}

async function openDetails(page, sel) {
  const open = await page.locator(sel).getAttribute('open');
  if (open === null) await page.click(sel + ' summary');
}

test.describe('Tous les champs modifiables', () => {
  test('FIELD-ALL-STATS : 4 chiffres (valeur+suffixe+texte) se répercutent et persistent', async ({ page }) => {
    await unlock(page);
    for (let i = 1; i <= 4; i++) {
      await page.fill('#cf-s' + i + 'v', 'V' + i);
      await page.fill('#cf-s' + i + 's', 's' + i);
      await page.fill('#cf-s' + i + 'l', 'L' + i);
    }
    await page.click('#cf-save');
    await page.goto('/index.html');
    for (let i = 1; i <= 4; i++) {
      await expect(page.locator('#s' + i + 'v')).toHaveText('V' + i + 's' + i);
      await expect(page.locator('#s' + i + 'l')).toHaveText('L' + i);
    }
    await page.reload();
    await expect(page.locator('#s1v')).toHaveText('V1s1');
    await unlock(page);
    for (let i = 1; i <= 4; i++) {
      await page.fill('#cf-s' + i + 'v', '');
      await page.fill('#cf-s' + i + 's', '');
      await page.fill('#cf-s' + i + 'l', '');
    }
    await page.click('#cf-save');
  });

  test('FIELD-ALL-CONTACT : coordonnées + réseaux se répercutent et persistent', async ({ page }) => {
    await unlock(page);
    const fields = ['cf-addr1', 'cf-addr2', 'cf-phone', 'cf-email', 'cf-ig', 'cf-fb', 'cf-wa', 'cf-maps'];
    const values = ['9 rue de Test', '69000 Lyon', '01 02 03 04 05', 'contact@test.fr',
                    'https://instagram.com/test', 'https://facebook.com/test', '+33600000000', 'https://maps.test/x'];
    for (let i = 0; i < fields.length; i++) await page.fill('#' + fields[i], values[i]);
    await page.click('#cf-save');
    await page.goto('/index.html');
    await expect(page.locator('#c-addr1')).toHaveText('9 rue de Test');
    await expect(page.locator('#c-addr2')).toHaveText('69000 Lyon');
    await expect(page.locator('#c-phone')).toHaveText('01 02 03 04 05');
    await expect(page.locator('#c-email')).toBeVisible();
    await expect(page.locator('#c-email')).toHaveText('contact@test.fr');
    await expect(page.locator('#c-socials .social-ic')).toHaveCount(3);
    await page.reload();
    await expect(page.locator('#c-phone')).toHaveText('01 02 03 04 05');
    await unlock(page);
    for (const id of fields) await page.fill('#' + id, '');
    await page.click('#cf-save');
  });

  test('FIELD-ALL-HOURS : 7 horaires éditables se répercutent (hero + carte) et persistent', async ({ page }) => {
    const idx = (new Date().getDay() + 6) % 7; // 0 = lundi — le jour affiché en hero
    await unlock(page);
    await openDetails(page, '#hours-details');
    await page.fill('#cf-h' + idx + 'o', '08:15');
    await page.fill('#cf-h' + idx + 'c', '21:45');
    await page.click('#cf-save');
    await page.goto('/index.html');
    const row = page.locator('#hours-rows .hours-row').nth(idx);
    await expect(row).toContainText('08:15');
    await expect(row).toContainText('21:45');
    await expect(page.locator('#hours-line')).toContainText('08:15');
    await expect(page.locator('#open-badge')).not.toHaveText('…');
    await page.reload();
    await expect(page.locator('#hours-rows .hours-row').nth(idx)).toContainText('08:15');
    await unlock(page);
    await openDetails(page, '#hours-details');
    await page.fill('#cf-h' + idx + 'o', '07:00');
    await page.fill('#cf-h' + idx + 'c', '20:30');
    await page.click('#cf-save');
  });

  test('FIELD-ALL-CONTENT : les 27 textes éditables se répercutent caractère par caractère', async ({ page }) => {
    await unlock(page);
    await openDetails(page, '#content-details');
    const keys = await page.evaluate(() => Object.keys(window.CONTENT_DEFAULTS));
    expect(keys.length).toBeGreaterThanOrEqual(27);
    for (const k of keys) await page.fill('#cf-' + k, 'MK-' + k);
    await page.click('#cf-save');
    await page.goto('/index.html');
    for (const k of keys) {
      await expect(page.locator('[data-edit="' + k + '"]').first()).toHaveText('MK-' + k);
    }
    await page.reload();
    await expect(page.locator('[data-edit="h-title"]').first()).toHaveText('MK-h-title');
    await unlock(page);
    await openDetails(page, '#content-details');
    await page.click('#btn-content-reset');
    await page.goto('/index.html');
    await expect(page.locator('h1[data-edit]')).not.toHaveText('MK-h-title');
  });
});
