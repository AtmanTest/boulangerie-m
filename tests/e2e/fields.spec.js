// tests/e2e/fields.spec.js — un cas par famille de champs (FIELD-*)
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

test.describe('Champs du back-office', () => {
  test('FIELD-STATS-01 chiffres éditables', async ({ page }) => {
    await unlock(page);
    await page.fill('#cf-s1v', '99');
    await page.fill('#cf-s1s', 'x');
    await page.fill('#cf-s1l', 'marques de test');
    await page.click('#cf-save');
    await page.goto('/index.html');
    await expect(page.locator('#s1v')).toHaveText('99x');
    await expect(page.locator('#s1l')).toHaveText('marques de test');
  });

  test('FIELD-CONTACT-01 coordonnées + réseaux', async ({ page }) => {
    await unlock(page);
    await page.fill('#cf-phone', '06 11 22 33 44');
    await page.fill('#cf-email', 'test@exemple.fr');
    await page.fill('#cf-addr1', '1 rue des Tests');
    await page.fill('#cf-ig', 'https://instagram.com/exemple');
    await page.fill('#cf-fb', 'https://facebook.com/exemple');
    await page.fill('#cf-wa', '+33611223344');
    await page.click('#cf-save');
    await page.goto('/index.html');
    await expect(page.locator('#c-phone')).toHaveText('06 11 22 33 44');
    await expect(page.locator('#c-email')).toBeVisible();
    await expect(page.locator('#c-socials .social-ic')).toHaveCount(3);
  });

  test('FIELD-PROD-01 formulaire recette', async ({ page }) => {
    await unlock(page);
    await page.click('#btn-add');
    await page.fill('#f-name', 'FIELD TEST');
    await page.selectOption('#f-cat', 'tartes');
    await page.fill('#f-price', '3,33 €');
    await page.fill('#f-ing', 'ingrédient de test');
    await page.check('#f-allerg input[value="gluten"]');
    await page.selectOption('#f-badge', 'best');
    await page.click('#form-save');
    const row = page.locator('#prod-rows tr', { hasText: 'FIELD TEST' });
    await expect(row).toContainText('3,33 €');
    await expect(row).toContainText('Tartes & flans');
    await expect(row).toContainText('Best-seller');
    page.once('dialog', (d) => d.accept());
    await row.locator('[data-del]').click();
    await expect(row).toBeHidden();
  });
});
