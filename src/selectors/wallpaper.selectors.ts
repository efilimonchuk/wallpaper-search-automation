/** Selectors for the wallpaper detail page. */
export const wallpaperSelectors = {
  /**
   * Download call-to-action. The detail page renders both a sticky-header and a
   * main-content button with this accessible name; the page object clicks the
   * last (primary) one.
   */
  downloadButton: 'button:has-text("Download")',
} as const;
