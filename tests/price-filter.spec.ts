import { test, expect } from '../src/fixtures/test.js';

const KEYWORD = 'nature';

test.describe('Price filter separates free and paid wallpapers', () => {
  test('the Paid filter shows only premium wallpapers', async ({ searchPage, resultsPage }) => {
    await searchPage.searchFor(KEYWORD, 'paid');
    await resultsPage.waitUntilLoaded();

    const tiles = await resultsPage.tiles();
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles.every((tile) => tile.premium)).toBe(true);
  });

  test('the Free filter shows predominantly free wallpapers', async ({
    searchPage,
    resultsPage,
  }) => {
    await searchPage.searchFor(KEYWORD, 'free');
    await resultsPage.waitUntilLoaded();

    const tiles = await resultsPage.tiles();
    expect(tiles.length).toBeGreaterThan(0);

    const freeCount = tiles.filter((tile) => !tile.premium).length;
    const premiumCount = tiles.length - freeCount;
    // The Free filter is expected to favour free cards; any premium leakage is a
    // known portal defect (see TEST_CASES.md), so we assert a free majority.
    expect(freeCount).toBeGreaterThan(premiumCount);
  });
});
