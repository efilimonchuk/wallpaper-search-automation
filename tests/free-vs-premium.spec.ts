import { test, expect } from '../src/fixtures/test.js';

const KEYWORD = 'nature';

test.describe('Distinguish free and premium wallpapers', () => {
  test('classifies every result and finds at least one free wallpaper', async ({
    searchPage,
    resultsPage,
  }) => {
    await searchPage.searchFor(KEYWORD);
    await resultsPage.waitUntilLoaded();

    const tiles = await resultsPage.tiles();
    expect(tiles.length).toBeGreaterThan(0);

    // Every tile is classifiable and links to a wallpaper detail page.
    for (const tile of tiles) {
      expect(typeof tile.premium).toBe('boolean');
      expect(tile.link).toContain('/wallpapers/');
    }

    // A free wallpaper must be available for the download journey.
    const freeCount = tiles.filter((tile) => !tile.premium).length;
    expect(freeCount).toBeGreaterThan(0);
  });
});
