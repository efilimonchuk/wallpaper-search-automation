import { mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import type { Locator, Page } from '@playwright/test';
import type { DownloadedFile, WaitOptions, WebDriver } from './WebDriver.js';

const DEFAULT_WAIT_MS = 15_000;
const DEFAULT_DOWNLOAD_MS = 60_000;

export interface PlaywrightDriverOptions {
  /** Directory where captured downloads are saved. Created on demand. */
  downloadDir: string;
  /**
   * Selector for a cookie-consent "accept" control. When provided, a background
   * watcher accepts the banner whenever it appears so it cannot block the flow.
   */
  consentSelector?: string;
}

const CONSENT_POLL_MS = 1_000;

/**
 * The one and only adapter that speaks Playwright.
 *
 * It implements the {@link WebDriver} port by wrapping a Playwright `Page`.
 * Nothing outside this file imports the Playwright runtime API, which keeps the
 * page-object layer free of any engine dependency.
 */
export class PlaywrightDriver implements WebDriver {
  private consentWatcherStopped = false;
  private consentWatcherPaused = false;
  private readonly consentWatcher: Promise<void>;

  constructor(
    private readonly page: Page,
    private readonly options: PlaywrightDriverOptions,
  ) {
    this.consentWatcher = this.watchConsent();
  }

  private at(selector: string, index: number): Locator {
    const base = this.page.locator(selector);
    return index < 0 ? base.last() : base.nth(index);
  }

  /** Accept the consent banner once if it is currently visible. */
  private async acceptConsentIfVisible(): Promise<void> {
    const selector = this.options.consentSelector;
    if (!selector) return;
    const accept = this.page.locator(selector).first();
    try {
      if (await accept.isVisible()) {
        await accept.click({ timeout: 3_000 }).catch(() => undefined);
        await accept.waitFor({ state: 'hidden', timeout: 3_000 }).catch(() => undefined);
      }
    } catch {
      /* Page navigating or closed — ignore and retry on the next tick. */
    }
  }

  /**
   * Background loop that dismisses the (intermittent, delayed) consent banner
   * throughout the journey. It is paused around the download so an acceptance
   * click can never interrupt the server-side "preparing download" countdown.
   */
  private async watchConsent(): Promise<void> {
    if (!this.options.consentSelector) return;
    while (!this.consentWatcherStopped) {
      if (!this.consentWatcherPaused) {
        await this.acceptConsentIfVisible();
      }
      await new Promise((resolve) => setTimeout(resolve, CONSENT_POLL_MS));
    }
  }

  /** Stop the consent watcher. Call during test teardown. */
  async stopConsentWatcher(): Promise<void> {
    this.consentWatcherStopped = true;
    await this.consentWatcher.catch(() => undefined);
  }

  async goto(target: string): Promise<void> {
    await this.page.goto(target, { waitUntil: 'domcontentloaded' });
  }

  async fill(selector: string, value: string): Promise<void> {
    await this.page.locator(selector).first().fill(value);
  }

  async press(selector: string, key: string): Promise<void> {
    await this.page.locator(selector).first().press(key);
  }

  async clickNth(selector: string, index: number): Promise<void> {
    await this.at(selector, index).click();
  }

  count(selector: string): Promise<number> {
    return this.page.locator(selector).count();
  }

  isVisible(selector: string): Promise<boolean> {
    return this.page.locator(selector).first().isVisible();
  }

  async waitForVisible(selector: string, options?: WaitOptions): Promise<void> {
    await this.page
      .locator(selector)
      .first()
      .waitFor({ state: 'visible', timeout: options?.timeoutMs ?? DEFAULT_WAIT_MS });
  }

  async waitForVisibleNth(selector: string, index: number, options?: WaitOptions): Promise<void> {
    await this.at(selector, index).waitFor({
      state: 'visible',
      timeout: options?.timeoutMs ?? DEFAULT_WAIT_MS,
    });
  }

  async waitForIdle(options?: WaitOptions): Promise<void> {
    await this.page
      .waitForLoadState('networkidle', { timeout: options?.timeoutMs ?? DEFAULT_WAIT_MS })
      .catch(() => {
        /* Ad-heavy pages may never fully idle — proceed with what has rendered. */
      });
  }

  async waitForUrlContains(fragment: string, options?: WaitOptions): Promise<void> {
    await this.page.waitForURL((url) => url.href.includes(fragment), {
      timeout: options?.timeoutMs ?? DEFAULT_WAIT_MS,
    });
  }

  async waitForUrlChange(fromUrl: string, options?: WaitOptions): Promise<void> {
    await this.page.waitForURL((url) => url.href !== fromUrl, {
      timeout: options?.timeoutMs ?? DEFAULT_WAIT_MS,
    });
  }

  attributesOf(selector: string, attribute: string): Promise<(string | null)[]> {
    return this.page
      .locator(selector)
      .evaluateAll((elements, attr) => elements.map((el) => el.getAttribute(attr)), attribute);
  }

  hasChildInEach(parentSelector: string, childSelector: string): Promise<boolean[]> {
    return this.page
      .locator(parentSelector)
      .evaluateAll(
        (elements, child) => elements.map((el) => el.querySelector(child) !== null),
        childSelector,
      );
  }

  currentUrl(): string {
    return this.page.url();
  }

  async downloadByClickingNth(
    selector: string,
    index: number,
    options?: WaitOptions,
  ): Promise<DownloadedFile> {
    // Clear any lingering consent banner up front, then pause the watcher so an
    // acceptance click cannot interrupt the "preparing download" countdown.
    this.consentWatcherPaused = true;
    await this.acceptConsentIfVisible();
    try {
      const downloadPromise = this.page.waitForEvent('download', {
        timeout: options?.timeoutMs ?? DEFAULT_DOWNLOAD_MS,
      });

      await this.at(selector, index).click();

      const download = await downloadPromise;
      const suggestedFilename = download.suggestedFilename();

      mkdirSync(this.options.downloadDir, { recursive: true });
      const destination = path.join(this.options.downloadDir, suggestedFilename);
      await download.saveAs(destination);

      return {
        path: destination,
        suggestedFilename,
        sizeBytes: statSync(destination).size,
      };
    } finally {
      this.consentWatcherPaused = false;
    }
  }

  async clickThenDownloadOrBlock(
    selector: string,
    index: number,
    blockSelector: string,
    options?: WaitOptions,
  ): Promise<'downloaded' | 'blocked' | 'neither'> {
    this.consentWatcherPaused = true;
    await this.acceptConsentIfVisible();
    try {
      const timeout = options?.timeoutMs ?? DEFAULT_WAIT_MS;
      const downloadWon = this.page
        .waitForEvent('download', { timeout })
        .then(() => 'downloaded' as const)
        .catch(() => null);
      const blockWon = this.page
        .locator(blockSelector)
        .first()
        .waitFor({ state: 'visible', timeout })
        .then(() => 'blocked' as const)
        .catch(() => null);

      await this.at(selector, index).click();

      return (await Promise.race([downloadWon, blockWon])) ?? 'neither';
    } finally {
      this.consentWatcherPaused = false;
    }
  }
}
