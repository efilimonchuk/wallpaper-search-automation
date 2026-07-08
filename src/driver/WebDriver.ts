/**
 * Technology-agnostic browser automation port.
 *
 * Page objects depend ONLY on this interface — never on a concrete automation
 * engine. Swapping the underlying engine means writing a new adapter that
 * implements this contract; page objects and specs stay untouched.
 *
 * Every method is expressed in terms of plain selector strings and values so
 * that the page-object layer carries the intent ("open the first free tile")
 * while the adapter owns all engine-specific mechanics.
 */

export interface DownloadedFile {
  /** Absolute path where the downloaded artifact was saved on disk. */
  path: string;
  /** File name suggested by the server (from the Content-Disposition header). */
  suggestedFilename: string;
  /** Size of the saved artifact in bytes. */
  sizeBytes: number;
}

export interface WaitOptions {
  timeoutMs?: number;
}

export interface WebDriver {
  /** Navigate to an application path (resolved against the configured base URL). */
  goto(target: string): Promise<void>;

  /** Type a value into the first element matching the selector. */
  fill(selector: string, value: string): Promise<void>;

  /** Press a keyboard key while the first matching element is focused. */
  press(selector: string, key: string): Promise<void>;

  /** Click the element at the given index (negative counts from the end). */
  clickNth(selector: string, index: number): Promise<void>;

  /** Number of elements currently matching the selector. */
  count(selector: string): Promise<number>;

  /** Whether the first matching element is visible. */
  isVisible(selector: string): Promise<boolean>;

  /** Wait until the first matching element becomes visible. */
  waitForVisible(selector: string, options?: WaitOptions): Promise<void>;

  /**
   * Wait until the element at `index` becomes visible (negative counts from the
   * end). Use when a selector matches several elements and only a specific one
   * — e.g. the primary, non-sticky button — is the actionable target.
   */
  waitForVisibleNth(selector: string, index: number, options?: WaitOptions): Promise<void>;

  /** Best-effort wait for network activity to settle (never throws on timeout). */
  waitForIdle(options?: WaitOptions): Promise<void>;

  /** Wait until the current URL contains the given fragment. */
  waitForUrlContains(fragment: string, options?: WaitOptions): Promise<void>;

  /** Wait until the current URL differs from `fromUrl` (i.e. a navigation happened). */
  waitForUrlChange(fromUrl: string, options?: WaitOptions): Promise<void>;

  /** Read one attribute from every element matching the selector, in order. */
  attributesOf(selector: string, attribute: string): Promise<(string | null)[]>;

  /**
   * For every element matching `parentSelector`, report whether it contains at
   * least one descendant matching `childSelector` — used to classify list items.
   */
  hasChildInEach(parentSelector: string, childSelector: string): Promise<boolean[]>;

  /** The current page URL. */
  currentUrl(): string;

  /**
   * Click the element at `index` and capture the file download it triggers.
   * Negative index counts from the end (e.g. -1 = last match).
   */
  downloadByClickingNth(
    selector: string,
    index: number,
    options?: WaitOptions,
  ): Promise<DownloadedFile>;

  /**
   * Click the element at `index` and report whether it started a download or was
   * blocked by an overlay (e.g. a paywall) appearing first. Resolves to
   * `'downloaded'`, `'blocked'` (blockSelector became visible), or `'neither'`.
   */
  clickThenDownloadOrBlock(
    selector: string,
    index: number,
    blockSelector: string,
    options?: WaitOptions,
  ): Promise<'downloaded' | 'blocked' | 'neither'>;
}
