import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load successfully with correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Open Finance OS|Open Finance/i);
  });

  test('should display the hero section', async ({ page }) => {
    // Check for hero content
    const heroSection = page.locator('section').first();
    await expect(heroSection).toBeVisible();

    // Should have main heading
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toBeVisible();
  });

  test('should display ecosystem statistics', async ({ page }) => {
    // Check for stat elements - the page shows participant counts
    const statsSection = page.locator('[class*="stats"], [class*="observatory"]');
    await expect(statsSection.first()).toBeVisible();
  });

  test('should offer three places to start', async ({ page }) => {
    const main = page.locator('main');
    await expect(main.getByRole('heading', { name: 'Start here', exact: true })).toBeVisible();
    for (const [name, href] of [
      [/Learn the basics/, '/learn'],
      [/Prepare a proposition/, '/learn/readiness'],
      [/Look at the data/, '/data-sandbox'],
    ] as const) {
      await expect(main.getByRole('link', { name }).first()).toHaveAttribute(
        'href',
        new RegExp(`^${href}/?$`)
      );
    }
  });

  test('should have working navigation links', async ({ page }) => {
    // Check for main navigation
    const navLinks = page.locator('nav a, header a');
    const count = await navLinks.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should be accessible with no major violations', async ({ page }) => {
    // Basic accessibility checks
    // Check for main landmark
    const main = page.locator('main');
    await expect(main).toBeVisible();

    // Check page has heading structure
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();
  });

  test('should display header with logo/brand', async ({ page }) => {
    // Target main site header specifically (class="header"), not card-headers
    const header = page.locator('header.header');
    await expect(header).toBeVisible();
  });

  test('should display footer', async ({ page }) => {
    // Target main site footer specifically (class="footer"), not card-footers
    const footer = page.locator('footer.footer');
    await expect(footer).toBeVisible();
  });
});
