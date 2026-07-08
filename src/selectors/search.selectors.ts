/** Price filter applied to a search: only free or only paid wallpapers. */
export type PriceFilter = 'free' | 'paid';

/** Selectors for the header search box and the browse entry point. */
export const searchSelectors = {
  /** Free-text search box in the site header. */
  input: 'input[name="search"]',
  /** Home-page call-to-action that opens the browsing portal. */
  browseNow: 'a:has-text("Browse Now")',
} as const;

/**
 * Routes used to reach the search experience.
 *
 * Most specs query the canonical `keyword` endpoint directly for determinism —
 * the header search box redirects inconsistently (one variant ignores the
 * keyword). The Price filter is URL-driven via `free=true` / `paid=true`, and
 * related keywords are only rendered on the `/find/<keyword>` feed.
 */
export const routes = {
  /** Marketing home page (hosts the Browse Now entry point). */
  home: '/',
  /** Search-results page for a keyword, optionally narrowed by price. */
  searchResults: (keyword: string, price?: PriceFilter): string => {
    const params = new URLSearchParams({ keyword });
    if (price === 'free') params.set('free', 'true');
    if (price === 'paid') params.set('paid', 'true');
    return `/wallpapers?${params.toString()}`;
  },
  /** Keyword "feed" page that lists results plus related keywords. */
  keywordFeed: (keyword: string): string => `/find/${encodeURIComponent(keyword)}`,
} as const;
