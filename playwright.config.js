// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Configuration Playwright — L'Atelier M
 * https://playwright.dev/docs/test-configuration
 *
 * Prérequis : un serveur statique sur le port 8123 (python3 -m http.server 8123)
 */
module.exports = defineConfig({
  testDir: './tests/e2e',
  timeout: 30 * 1000,
  expect: { timeout: 5 * 1000 },
  fullyParallel: false,          // les tests partagent le localStorage : séquentiel
  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: 1,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:8123',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile',   use: { ...devices['iPhone 13'] } },
    // Optionnels (lancer manuellement si besoin) : firefox, webkit desktop
  ],
  /* le serveur doit tourner avant : voir package.json "pretest" */
});
