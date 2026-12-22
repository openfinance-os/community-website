import { test, expect } from '@playwright/test';

test.describe('Observatory Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/observatory');
  });

  test('should load observatory page successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Observatory|Open Finance/i);
  });

  test('should display ecosystem statistics', async ({ page }) => {
    // Look for stat cards or statistics section
    const statsSection = page.locator('[class*="stat"], [class*="card"]');
    const count = await statsSection.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should display participant information', async ({ page }) => {
    // Check for participant-related content
    const pageContent = await page.textContent('main');
    expect(pageContent?.toLowerCase()).toMatch(/participant|bank|provider|ecosystem/i);
  });

  test('should have data visualization elements', async ({ page }) => {
    // Look for charts or data visualization components
    const charts = page.locator('svg, [class*="chart"], [class*="donut"], canvas');
    const count = await charts.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should display role distribution', async ({ page }) => {
    // Check for role information
    const pageContent = await page.textContent('body');
    // Should mention common roles in open finance
    expect(pageContent).toMatch(/ASPSP|TPP|Provider|Bank/i);
  });

  test('should be responsive', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    const main = page.locator('main');
    await expect(main).toBeVisible();

    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(main).toBeVisible();

    // Test desktop viewport
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(main).toBeVisible();
  });
});

for (const path of ['/observatory/', '/observatory/sandbox/']) {
  test.describe(`participant list on ${path}`, () => {
    test('starts short on a phone, and opens in full on request', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      const cards = page.locator('.participant-card-wrapper');
      const total = await cards.count();
      expect(total).toBeGreaterThan(8);
      await expect(cards.filter({ visible: true })).toHaveCount(8);
      await page.getByRole('button', { name: `Show all ${total}` }).click();
      await expect(cards.filter({ visible: true })).toHaveCount(total);
      await expect(cards.nth(8).locator('a')).toBeFocused();
    });

    test('searches every participant from a phone and keeps the search in the address', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      const last = page.locator('.participant-card-wrapper').last();
      const name = (await last.getAttribute('data-participant-name'))!;
      await expect(last).toBeHidden();
      await page.locator('#participant-search').fill(name);
      await expect(last).toBeVisible();
      await expect(page).toHaveURL(/search=/);
      await page.reload();
      await expect(last).toBeVisible();
    });

    test('shows the full list on a wide screen and without JavaScript', async ({
      page,
      browser,
      baseURL,
    }) => {
      await page.goto(path);
      const cards = page.locator('.participant-card-wrapper');
      const total = await cards.count();
      await expect(cards.filter({ visible: true })).toHaveCount(total);

      const context = await browser.newContext({
        baseURL,
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });
      const plain = await context.newPage();
      await plain.goto(path);
      await expect(
        plain.locator('.participant-card-wrapper').filter({ visible: true })
      ).toHaveCount(total);
      await context.close();
    });
  });
}
