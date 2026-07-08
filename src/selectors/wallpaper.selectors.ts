/** Selectors for the wallpaper detail page. */
export const wallpaperSelectors = {
  /**
   * Download call-to-action. The detail page renders both a sticky-header and a
   * main-content button with this accessible name; the page object clicks the
   * last (primary) one.
   */
  downloadButton: 'button:has-text("Download")',

  /**
   * Paywall shown when an anonymous user tries to download a premium wallpaper:
   * the download is gated behind signing in / watching an ad / buying credits.
   */
  premiumGate: 'button:has-text("Login & Watch Ad"), button:has-text("Buy Credits")',
} as const;
