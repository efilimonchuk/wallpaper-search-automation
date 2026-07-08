/** Selectors for the cookie-consent banner shown intermittently on first visit. */
export const consentSelectors = {
  /** Button that accepts all cookies and dismisses the consent banner. */
  acceptButton: 'button:has-text("Accept All Cookies")',
} as const;
