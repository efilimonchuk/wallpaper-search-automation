import { test, expect } from '../src/fixtures/test.js';

const KEYWORD = 'nature';

test.describe('Search wallpapers by keyword', () => {
  test('returns a non-empty, keyword-relevant set of results', async ({
    searchPage,
    resultsPage,
  }) => {
    await searchPage.searchFor(KEYWORD);
    await resultsPage.waitUntilLoaded();

    expect(await resultsPage.count()).toBeGreaterThan(0);

    const tiles = await resultsPage.tiles();
    const relevant = tiles.filter((tile) => tile.name.toLowerCase().includes(KEYWORD));
    expect(relevant.length).toBeGreaterThan(0);
  });
});
