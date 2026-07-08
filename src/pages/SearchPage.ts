import type { WebDriver } from '../driver/WebDriver.js';
import { routes, type PriceFilter } from '../selectors/search.selectors.js';

/**
 * Entry point for a keyword search. Navigates to the search-results endpoint
 * for the given keyword, optionally narrowed by the Free/Paid price filter.
 */
export class SearchPage {
  constructor(private readonly driver: WebDriver) {}

  /** Search wallpapers by keyword and land on the results page. */
  async searchFor(keyword: string, price?: PriceFilter): Promise<void> {
    await this.driver.goto(routes.searchResults(keyword, price));
  }
}
