import { test, expect } from '../src/fixtures/test.js';
import { inspectImage, isValidImage } from '../src/utils/files.js';

const KEYWORD = 'nature';

test.describe('Download a free wallpaper', () => {
  test('downloads a free wallpaper and saves a valid image file', async ({
    searchPage,
    resultsPage,
    wallpaperPage,
  }) => {
    await searchPage.searchFor(KEYWORD);
    await resultsPage.waitUntilLoaded();

    const freeWallpaper = await resultsPage.firstFree();

    await wallpaperPage.open(freeWallpaper.link);
    await wallpaperPage.waitUntilLoaded();

    const file = await wallpaperPage.download();

    // Final verification: the artifact really landed on disk as a valid image.
    const inspection = inspectImage(file.path);
    expect(inspection.exists).toBe(true);
    expect(inspection.sizeBytes).toBeGreaterThan(0);
    expect(isValidImage(inspection)).toBe(true);
  });
});
