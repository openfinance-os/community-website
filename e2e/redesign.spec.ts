import { test, expect } from '@playwright/test';

for (const theme of ['light', 'dark']) {
  test(`redesign stays usable in ${theme} mode on mobile and desktop`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        /^\s*Open finance\.\s*In full view\.\s*$/
      );
      await expect(
        page.getByRole('link', { name: 'Open the UAE edition', exact: true })
      ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width
      );
      expect(await page.locator('h1').evaluate((el) => getComputedStyle(el).fontFamily)).toContain(
        'DM Sans'
      );
      await expect(page.locator('.search-trigger')).toBeVisible();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const menu = page.getByRole('button', { name: 'Toggle menu', exact: true });
    await menu.click();
    await expect(
      page.getByRole('navigation', { name: 'Mobile navigation', exact: true })
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    if (theme === 'dark') {
      await menu.click();
      await expect(page.locator('.theme-label-dark')).toBeVisible();
      const menuBackground = await page
        .locator('.nav-mobile')
        .evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(menuBackground).toBe('rgb(23, 48, 46)');
    }
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`mobile map stays put when heavier fonts load in ${theme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme });
    let releaseFonts!: () => void;
    let heldFonts = 0;
    const fontGate = new Promise<void>((resolve) => {
      releaseFonts = resolve;
    });
    await page.route('**/fonts/dm-sans-*.woff2', async (route) => {
      if (/(semibold|bold)\.woff2$/.test(route.request().url())) {
        heldFonts++;
        await fontGate;
      }
      await route.continue();
    });
    try {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.evaluate(async () => {
        await Promise.all([
          document.fonts.load('400 15px "DM Sans"'),
          document.fonts.load('500 56px "DM Sans"'),
        ]);
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
      });
      await expect.poll(() => heldFonts).toBe(2);
      const snapshot = page.locator('[data-where] .world');
      const before = await snapshot.boundingBox();
      releaseFonts();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
      });
      const after = await snapshot.boundingBox();
      expect(Math.abs(after!.y - before!.y)).toBeLessThanOrEqual(1);
    } finally {
      releaseFonts();
    }
  });
}
