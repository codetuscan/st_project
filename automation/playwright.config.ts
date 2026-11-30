import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

/**
 * Playwright configuration for the CSE731 security assessment.
 *
 * The tests are API-level (request manipulation), so they run without opening a
 * browser window, but we keep three browser projects to demonstrate the
 * cross-browser execution Playwright supports. Tokens are read from a local
 * .env file (never committed) — see .env.example.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: { accept: '*/*' },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
