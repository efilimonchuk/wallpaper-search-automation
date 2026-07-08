import type { WebDriver } from '../driver/WebDriver.js';
import { resultsSelectors } from '../selectors/results.selectors.js';

/** A single wallpaper as presented in the search-results grid. */
export interface WallpaperTile {
  /** Human-readable name shown on the tile. */
  name: string;
  /** True when the tile is marked premium, false when it is free. */
  premium: boolean;
  /** Relative link to the wallpaper detail page. */
  link: string;
}

/**
 * The search-results grid, offering read access to the wallpaper tiles and the
 * ability to tell free tiles from premium ones.
 */
export class ResultsPage {
  constructor(private readonly driver: WebDriver) {}

  /**
   * Wait until the results grid has rendered and settled, so that premium crown
   * markers are present before any free/premium classification is read.
   */
  async waitUntilLoaded(): Promise<void> {
    await this.driver.waitForVisible(resultsSelectors.tile, { timeoutMs: 30_000 });
    await this.driver.waitForIdle({ timeoutMs: 8_000 });
  }

  /** How many result tiles are currently rendered. */
  count(): Promise<number> {
    return this.driver.count(resultsSelectors.tile);
  }

  /**
   * Read every rendered tile as structured data, classifying each as free or
   * premium by the presence of the premium badge.
   */
  async tiles(): Promise<WallpaperTile[]> {
    const [names, links, premiumFlags] = await Promise.all([
      this.driver.attributesOf(resultsSelectors.tile, resultsSelectors.nameAttribute),
      this.driver.attributesOf(resultsSelectors.tile, resultsSelectors.linkAttribute),
      this.driver.hasChildInEach(resultsSelectors.tile, resultsSelectors.premiumMarker),
    ]);

    return names.map((name, index) => ({
      name: name ?? '',
      link: links[index] ?? '',
      premium: premiumFlags[index] ?? false,
    }));
  }

  /** The first free (non-premium) tile that links to a detail page. */
  async firstFree(): Promise<WallpaperTile> {
    const free = (await this.tiles()).find((tile) => !tile.premium && tile.link.length > 0);
    if (!free) {
      throw new Error('No free wallpaper was found in the search results.');
    }
    return free;
  }

  /** The first premium tile that links to a detail page. */
  async firstPremium(): Promise<WallpaperTile> {
    const premium = (await this.tiles()).find((tile) => tile.premium && tile.link.length > 0);
    if (!premium) {
      throw new Error('No premium wallpaper was found in the search results.');
    }
    return premium;
  }

  /** How many related-keyword links are shown above the feed. */
  relatedKeywordCount(): Promise<number> {
    return this.driver.count(resultsSelectors.relatedKeyword);
  }

  /**
   * Click the first related keyword that leads to a different search and wait
   * for the new feed to load. Returns the keyword that was opened.
   */
  async openRelatedKeyword(): Promise<{ keyword: string }> {
    const from = this.driver.currentUrl();
    const currentPath = new URL(from).pathname;
    const hrefs = await this.driver.attributesOf(resultsSelectors.relatedKeyword, 'href');

    const index = hrefs.findIndex(
      (href) => href !== null && new URL(href, from).pathname !== currentPath,
    );
    if (index < 0) {
      throw new Error('No related keyword leading to a new search was found.');
    }

    const targetPath = new URL(hrefs[index] as string, from).pathname;
    await this.driver.clickNth(resultsSelectors.relatedKeyword, index);
    await this.driver.waitForUrlChange(from, { timeoutMs: 30_000 });

    return { keyword: decodeURIComponent(targetPath.replace('/find/', '')) };
  }
}
