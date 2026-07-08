import { test, expect } from '../src/fixtures/test.js';

const KEYWORD = 'nature';

test.describe('Search via the header search box', () => {
  test('typing a keyword from the browse entry point lands on keyword results', async ({
    searchPage,
    resultsPage,
  }) => {
    await searchPage.startFromHome();
    // submitSearch waits for the URL to reflect the keyword, so reaching this
    // point already asserts the box navigated to a keyword-search page.
    await searchPage.submitSearch(KEYWORD);

    await resultsPage.waitUntilLoaded();
    expect(await resultsPage.count()).toBeGreaterThan(0);
  });
});
