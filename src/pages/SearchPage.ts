import type { WebDriver } from '../driver/WebDriver.js';
import { routes } from '../selectors/search.selectors.js';

/**
 * Entry point for a keyword search. Navigates to the search-results endpoint
 * for the given keyword.
 */
export class SearchPage {
  constructor(private readonly driver: WebDriver) {}

  /** Search wallpapers by keyword and land on the results page. */
  async searchFor(keyword: string): Promise<void> {
    await this.driver.goto(routes.searchResults(keyword));
  }
}
