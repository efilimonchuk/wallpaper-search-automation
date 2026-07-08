import type { DownloadedFile, WebDriver } from '../driver/WebDriver.js';
import { wallpaperSelectors } from '../selectors/wallpaper.selectors.js';

/**
 * A wallpaper detail page, from which a free wallpaper can be downloaded.
 */
export class WallpaperPage {
  constructor(private readonly driver: WebDriver) {}

  /** Navigate directly to a wallpaper detail page. */
  async open(link: string): Promise<void> {
    await this.driver.goto(link);
  }

  /**
   * Wait until the primary download call-to-action is visible. The page also
   * renders a hidden sticky-header download button, so we target the last
   * (main-content) match — the same one {@link download} clicks.
   */
  async waitUntilLoaded(): Promise<void> {
    await this.driver.waitForVisibleNth(wallpaperSelectors.downloadButton, -1, {
      timeoutMs: 30_000,
    });
  }

  /**
   * Trigger the download and return the saved file's details. The portal shows
   * a short "preparing your download" countdown before the browser download
   * starts, so a generous timeout is allowed.
   */
  download(): Promise<DownloadedFile> {
    return this.driver.downloadByClickingNth(wallpaperSelectors.downloadButton, -1, {
      timeoutMs: 90_000,
    });
  }
}
