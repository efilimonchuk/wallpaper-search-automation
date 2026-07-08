/** Price filter applied to a search: only free or only paid wallpapers. */
export type PriceFilter = 'free' | 'paid';

/**
 * Routes used to reach the search experience.
 *
 * Search is driven through the canonical results endpoint. The site's header
 * search box was found to redirect inconsistently — one variant lands on an
 * endpoint that ignores the keyword and returns an unfiltered grid — so the
 * suite queries the reliable `keyword` endpoint directly (see TEST_CASES.md).
 * The Price filter is URL-driven via `free=true` / `paid=true`.
 */
export const routes = {
  /** Search-results page for a keyword, optionally narrowed by price. */
  searchResults: (keyword: string, price?: PriceFilter): string => {
    const params = new URLSearchParams({ keyword });
    if (price === 'free') params.set('free', 'true');
    if (price === 'paid') params.set('paid', 'true');
    return `/wallpapers?${params.toString()}`;
  },
} as const;
