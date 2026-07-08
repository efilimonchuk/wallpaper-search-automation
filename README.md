# Wallpaper Portal — Search & Download Automation

End-to-end tests that verify a user can **search a wallpaper portal by keyword,
tell free wallpapers from premium ones, download a free wallpaper, and confirm
the file actually landed on disk**.

Built with **Playwright + TypeScript** using a layered Page Object Model behind a
driver abstraction.

## Requirements

- Node.js 20+ (developed on Node 22)
- The portal URL under test, supplied at runtime via `BASE_URL` (see below)

## Setup

```bash
npm install
npx playwright install chromium
```

## Configure the target URL

The portal domain is **never hard-coded**. Provide it at runtime, either in a
local, untracked `.env` file or inline on the command line.

```bash
cp .env.example .env      # then edit .env and set BASE_URL=<portal-url>
```

`.env` is git-ignored. Alternatively pass it per-run:

```bash
BASE_URL=<portal-url> npm test
```

## Run the tests

```bash
# Run the whole suite
BASE_URL=<portal-url> npm test

# Individual journeys
BASE_URL=<portal-url> npm run test:search      # search by keyword (direct)
BASE_URL=<portal-url> npm run test:box          # search via the real header box
BASE_URL=<portal-url> npm run test:related      # related-keyword search
BASE_URL=<portal-url> npm run test:classify    # free vs premium
BASE_URL=<portal-url> npm run test:price        # free/paid price filter
BASE_URL=<portal-url> npm run test:download    # download a free wallpaper + verify file
BASE_URL=<portal-url> npm run test:gate         # premium download is paywalled

# Headed (watch it run) and HTML report
BASE_URL=<portal-url> npm run test:headed
npm run report
```

Downloaded files are saved under `downloads/<test-name>/` and asserted on.

## What is covered

| Test | File |
|------|------|
| Search returns relevant results | `tests/search-by-keyword.spec.ts` |
| Search via the real header search box (home → Browse Now → type) | `tests/search-via-box.spec.ts` |
| A related keyword starts a new search | `tests/related-keyword.spec.ts` |
| Classify free vs premium; a free one exists | `tests/free-vs-premium.spec.ts` |
| Price filter separates free vs paid (`free=true`/`paid=true`) | `tests/price-filter.spec.ts` |
| Download a free wallpaper and validate the file | `tests/download-free-wallpaper.spec.ts` |
| Premium download is blocked by the sign-in / credits paywall | `tests/premium-download-gate.spec.ts` |

See [docs/TEST_CASES.md](docs/TEST_CASES.md) for the full proposed test cases and
the findings from studying the live portal.

## Architecture

The design satisfies two constraints: **selectors never appear in test files**,
and **page objects never reference the driver**.

```
tests/*.spec.ts            Specs — call page objects + assert. No selectors, no driver.
src/pages/*.ts             Page objects — orchestrate steps via the WebDriver PORT
                           and import selectors. Never import Playwright.
src/selectors/*.ts         All selectors live here (and nowhere else).
src/driver/WebDriver.ts    The port: a technology-agnostic interface.
src/driver/PlaywrightDriver.ts   The ONLY file that imports the Playwright engine.
src/fixtures/test.ts       Wires the adapter into the page objects; specs import
                           `test`/`expect` from here, so they never see the driver.
src/utils/files.ts         Download verification (exists + size + image magic bytes).
```

- **Selectors out of tests, and out of page logic:** every selector is a string
  in `src/selectors/`. Specs only call page-object methods; page objects only
  reference selector constants.
- **Page objects don't touch the driver:** they depend on the `WebDriver`
  interface (the *port*). Only `PlaywrightDriver` (the *adapter*) imports
  Playwright, so the engine could be swapped by rewriting one file.

## Notable real-world handling

- **Search, two ways:** a dedicated test exercises the real header search box
  (home → Browse Now → type → submit). Because that box redirects inconsistently
  (one variant ignores the keyword), the *other* specs query the canonical
  `/wallpapers?keyword=<keyword>` endpoint for determinism, and related-keyword
  links are read from the `/find/<keyword>` feed. Details in
  [docs/TEST_CASES.md](docs/TEST_CASES.md).
- **Cookie consent:** an intermittent consent banner is accepted automatically by
  a background watcher, which is paused around the download so it can't interrupt
  the countdown.
- **Ad-gated download:** the "preparing your download" countdown is ad-backed and
  can take tens of seconds; the download step uses a generous timeout. The suite
  runs serially (one worker) with one retry to stay stable against a live,
  ad-served third-party flow.
- **Download verification:** the saved file is validated by size and image magic
  bytes, not by its extension.
