import { test, expect } from '../src/fixtures/test.js';

const KEYWORD = 'nature';

test.describe('Related keywords start a new search', () => {
  test('opening a related keyword loads a fresh set of results', async ({
    searchPage,
    resultsPage,
  }) => {
    await searchPage.openKeywordFeed(KEYWORD);
    await resultsPage.waitUntilLoaded();

    expect(await resultsPage.relatedKeywordCount()).toBeGreaterThan(0);

    const { keyword } = await resultsPage.openRelatedKeyword();
    expect(keyword.length).toBeGreaterThan(0);

    await resultsPage.waitUntilLoaded();
    expect(await resultsPage.count()).toBeGreaterThan(0);
  });
});
