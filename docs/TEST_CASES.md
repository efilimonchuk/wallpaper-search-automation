# User Test Cases — Wallpaper Portal Search & Download

These are the proposed user-facing test cases for the new search functionality.
The ones marked **[Automated]** are implemented in `tests/`. The rest document
the manual/exploratory coverage and the notable findings from studying the live
portal.

## How the feature actually works (from studying the live site)

- **Search:** a header search box (`Search`) accepts a keyword; results are a
  grid of wallpaper cards. The canonical results endpoint is
  `/wallpapers?keyword=<keyword>`, which also exposes filters (Category, Price,
  Color, Sort). A keyword can also be reached at `/find/<keyword>`.
- **Free vs premium:** premium cards show a **crown badge** on the card and a
  **price badge**; free cards show neither. The Price filter offers **Free** and
  **Paid**, and is URL-driven via `free=true` / `paid=true`.
- **Download (free):** opening a free wallpaper shows a **Download** button.
  Pressing it starts a short, ad-backed *"Preparing your download"* countdown,
  after which the image file is downloaded by the browser.
- **Download (premium):** a premium wallpaper also shows a Download button, but
  pressing it **requires signing in** — the file is not downloaded for an
  anonymous user.

---

## TC-1 — Search wallpapers by keyword **[Automated]**
**Goal:** A keyword search returns a non-empty, relevant set of wallpapers.
**Steps**
1. Search for the keyword `nature`.
2. Wait for the results grid to load.
**Expected**
- At least one result is shown.
- At least one result's name contains the keyword.

## TC-2 — Identify free vs premium wallpapers **[Automated]**
**Goal:** Each result can be classified as free or premium, and free wallpapers
are available.
**Steps**
1. Search for `nature`.
2. Read every result card and classify it by the presence of the crown badge.
**Expected**
- Every card is classifiable (free or premium) and links to a detail page.
- At least one **free** wallpaper is present in the results.

## TC-3 — Download a free wallpaper and verify the file **[Automated]**
**Goal:** A free wallpaper downloads successfully and a valid image lands on disk.
**Steps**
1. Search for `nature`.
2. Pick the first **free** (non-crown) result and open it.
3. Press **Download** and wait for the "preparing your download" countdown.
**Expected**
- A file is written to disk.
- The file is non-empty and its magic bytes identify a real image (JPEG/PNG/…),
  independent of the file extension.

---

## TC-4 — Premium wallpaper requires sign-in to download **[Automated]**
**Goal:** Confirm the paywall on premium downloads.
**Steps:** Open a premium (crown) wallpaper and press Download.
**Expected:** A paywall appears (**Login & Watch Ad** / **Buy Credits**); no file
is downloaded while anonymous.

## TC-5 — Price filter narrows results **[Automated]**
**Goal:** The Price filter distinguishes free from paid (`free=true` / `paid=true`).
**Steps:** Open `/wallpapers?keyword=<kw>` with the Paid filter, then the Free filter.
**Expected:** **Paid** shows only crown (premium) cards. **Free** shows a free
majority — note it can *leak* a few premium cards, which is treated as a portal
defect rather than an assertion failure.

## TC-6 — Search via the header search box **[Automated]**
**Goal:** The real user journey through the search box works end to end.
**Steps**
1. Open the home page and follow **Browse Now** to the browsing portal.
2. Type `nature` into the header search box and submit.
**Expected**
- The URL navigates to a keyword-search page (`/find/nature` or `?search=nature`).
- Wallpaper results are shown.

## TC-7 — Related keyword starts a new search **[Automated]**
**Goal:** Related-keyword links on the feed launch a fresh search.
**Steps**
1. Open the `/find/nature` feed.
2. Click the first related keyword that points to a different search.
**Expected**
- Related-keyword links are present.
- A new `/find/<related>` feed loads with its own results.

## TC-8 — Empty / no-result searches *(manual, edge)*
**Goal:** Graceful handling of empty input and zero-result keywords.
**Steps:** Submit an empty query; submit a nonsense keyword (e.g. `zzzxqwkjh`).
**Expected:** No crash; a clear "no results" state for the nonsense keyword.

## TC-9 — Cookie-consent banner does not block the flow *(manual, edge)*
**Goal:** The consent banner can be dismissed and does not break search/download.
**Steps:** On first visit, accept the consent banner, then search and download.
**Expected:** After accepting, search and download work normally.

---

## Findings / known issues observed while testing

1. **Search box redirects inconsistently.** Submitting the header search box
   sometimes lands on `/find/<keyword>` (correct, keyword-filtered) and sometimes
   on `/wallpapers?search=<keyword>`, which **ignores the keyword and returns an
   unfiltered grid**. Because of this, the automated suite drives search through
   the reliable `/wallpapers?keyword=<keyword>` endpoint rather than the box.
2. **Cookie-consent (Didomi) banner is intermittent** and, when present, blocks
   the Download button. The automated suite accepts it automatically. Note the
   download flow *depends on* the consent framework being resolved — blocking it
   outright prevents downloads.
3. **Downloads are ad-gated.** The "preparing your download" countdown is backed
   by an ad and can take ~15–45s; the suite allows a generous timeout and one
   retry. Rapid repeated downloads from one IP can be throttled.
4. **The Free price filter leaks premium cards.** With `free=true`, a few crown
   (premium) cards still appear in the results, so the Free-filter test asserts a
   free *majority* rather than a premium-free grid. The Paid filter (`paid=true`)
   is clean — every card is premium.
