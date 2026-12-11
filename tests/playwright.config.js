// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Configuration Playwright — L'Atelier M
 * https://playwright.dev/docs/test-configuration
 *
 * Prérequis : un serveur statique sur le port 8123 (python3 -m http.server 8123)
 */
module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30 * 1000,
  expect: { timeout: 5 * 1000 },
  fullyParallel: false,          // les tests partagent le localStorage : séquentiel
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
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
    { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
    { name: 'mobile',   use: { ...devices['iPhone 13'] } },
  ],
  /* le serveur doit tourner avant : voir package.json "pretest" */
});
