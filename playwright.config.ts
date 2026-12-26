import { defineConfig } from '@playwright/test';

// Uses the installed Google Chrome (also present on GitHub's runners), so there is no browser to download.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 30_000,
  use: { channel: 'chrome', locale: 'it-IT' },
});
