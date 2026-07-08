/** Selectors describing the search-results grid and its wallpaper tiles. */
export const resultsSelectors = {
  /** A single wallpaper result tile: a card that links to a detail page. */
  tile: 'a[href*="/wallpapers/"]:has(div[class*="Card_card"])',

  /**
   * The premium "crown" marker: an element whose inline background image points
   * at the premium icon asset (`.../premium.<hash>.png`). Present only on
   * premium tiles; free tiles omit it. Matching the asset path (rather than a
   * generic badge class) keeps free/premium classification precise.
   */
  premiumMarker: '[style*="/premium."]',

  /** Tile attribute that carries the human-readable wallpaper name. */
  nameAttribute: 'title',

  /** Tile attribute that carries the link to the wallpaper detail page. */
  linkAttribute: 'href',

  /** Visible related-keyword links shown above a `/find/<keyword>` feed. */
  relatedKeyword: 'a[href*="/find/"]:visible',
} as const;
