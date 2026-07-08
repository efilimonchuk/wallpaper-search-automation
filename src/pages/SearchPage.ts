import type { WebDriver } from '../driver/WebDriver.js';
import { routes, searchSelectors, type PriceFilter } from '../selectors/search.selectors.js';

/**
 * Entry point for a keyword search. Supports two paths: a deterministic
 * navigation to the results endpoint, and the real header search-box journey.
 */
export class SearchPage {
  constructor(private readonly driver: WebDriver) {}

  /** Search wallpapers by keyword and land on the results page (direct URL). */
  async searchFor(keyword: string, price?: PriceFilter): Promise<void> {
    await this.driver.goto(routes.searchResults(keyword, price));
  }

  /** Open the `/find/<keyword>` feed, which lists results plus related keywords. */
  async openKeywordFeed(keyword: string): Promise<void> {
    await this.driver.goto(routes.keywordFeed(keyword));
  }

  /** Open the home page and follow the Browse Now entry point to the search box. */
  async startFromHome(): Promise<void> {
    await this.driver.goto(routes.home);
    await this.driver.clickNth(searchSelectors.browseNow, 0);
    await this.driver.waitForVisible(searchSelectors.input);
  }

  /** Type a keyword into the header search box, submit it, and await the results URL. */
  async submitSearch(keyword: string): Promise<void> {
    await this.driver.fill(searchSelectors.input, keyword);
    await this.driver.press(searchSelectors.input, 'Enter');
    await this.driver.waitForUrlContains(keyword, { timeoutMs: 30_000 });
  }
}
