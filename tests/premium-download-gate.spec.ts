import { test, expect } from '../src/fixtures/test.js';

const KEYWORD = 'nature';

test.describe('Premium wallpaper download is gated', () => {
  test('downloading a premium wallpaper is blocked by a sign-in / credits paywall', async ({
    searchPage,
    resultsPage,
    wallpaperPage,
  }) => {
    await searchPage.searchFor(KEYWORD, 'paid');
    await resultsPage.waitUntilLoaded();

    const premiumWallpaper = await resultsPage.firstPremium();
    expect(premiumWallpaper.premium).toBe(true);

    await wallpaperPage.open(premiumWallpaper.link);
    await wallpaperPage.waitUntilLoaded();

    // Pressing Download must not deliver a file — it must hit the paywall.
    const outcome = await wallpaperPage.attemptDownload();
    expect(outcome).toBe('blocked');
  });
});
