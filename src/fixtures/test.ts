import path from 'node:path';
import { test as base, expect } from '@playwright/test';
import { PlaywrightDriver } from '../driver/PlaywrightDriver.js';
import type { WebDriver } from '../driver/WebDriver.js';
import { SearchPage } from '../pages/SearchPage.js';
import { ResultsPage } from '../pages/ResultsPage.js';
import { WallpaperPage } from '../pages/WallpaperPage.js';
import { consentSelectors } from '../selectors/consent.selectors.js';

/**
 * Test fixtures wire the Playwright adapter into the page objects and hand the
 * ready-to-use pages to each spec. Specs import `test`/`expect` from here (not
 * from `@playwright/test`), so they never touch the driver directly.
 */
interface Fixtures {
  driver: WebDriver;
  searchPage: SearchPage;
  resultsPage: ResultsPage;
  wallpaperPage: WallpaperPage;
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'test';
}

export const test = base.extend<Fixtures>({
  driver: async ({ page }, use, testInfo) => {
    const downloadDir = path.join(process.cwd(), 'downloads', slugify(testInfo.title));
    // The driver runs a background watcher that accepts the intermittent
    // cookie-consent banner throughout the test (paused around downloads).
    const driver = new PlaywrightDriver(page, {
      downloadDir,
      consentSelector: consentSelectors.acceptButton,
    });
    try {
      await use(driver);
    } finally {
      await driver.stopConsentWatcher();
    }
  },
  searchPage: async ({ driver }, use) => {
    await use(new SearchPage(driver));
  },
  resultsPage: async ({ driver }, use) => {
    await use(new ResultsPage(driver));
  },
  wallpaperPage: async ({ driver }, use) => {
    await use(new WallpaperPage(driver));
  },
});

export { expect };
