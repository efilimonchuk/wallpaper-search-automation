/**
 * Routes used to reach the search experience.
 *
 * Search is driven through the canonical results endpoint. The site's header
 * search box was found to redirect inconsistently — one variant lands on an
 * endpoint that ignores the keyword and returns an unfiltered grid — so the
 * suite queries the reliable `keyword` endpoint directly (see TEST_CASES.md).
 */
export const routes = {
  /** Search-results page for a given keyword. */
  searchResults: (keyword: string): string =>
    `/wallpapers?keyword=${encodeURIComponent(keyword)}`,
} as const;
