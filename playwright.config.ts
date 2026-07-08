import { defineConfig, devices } from '@playwright/test';

// Load a local, untracked .env if present so the portal URL never lives in source.
try {
  process.loadEnvFile('.env');
} catch {
  // No .env file — BASE_URL is expected to be provided inline on the command line.
}

const baseURL = process.env.BASE_URL;

if (!baseURL) {
  throw new Error(
    'BASE_URL is not set. Provide it via a local .env file or inline, e.g. `BASE_URL=<portal-url> npm test`.',
  );
}

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  // Run serially: the ad-backed download countdown is sensitive to contention
  // when several browser contexts hammer the live site at once, and one worker
  // is also a politer load on a third-party service.
  workers: 1,
  // Generous per-test budget: the download journey includes an ad-backed
  // "preparing your download" countdown (~30s) before the file transfer begins.
  timeout: 180_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    acceptDownloads: true,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
    locale: 'en-US',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
