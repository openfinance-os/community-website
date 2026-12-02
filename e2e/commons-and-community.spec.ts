import { expect, test } from '@playwright/test';

test.describe('Commons catalog improvements', () => {
  test('renders unified catalog without zero-stat banners or duplicate featured cards', async ({
    page,
  }) => {
    await page.goto('/commons/');

    await expect(page.locator('main')).not.toContainText('UPDATED THIS MONTH');
    await expect(page.locator('main')).not.toContainText('0 AI TOOLS');

    // Every published contribution card appears once (no separate duplicate Featured grid)
    const hrefs = await page
      .locator('.contribution-card .card-content')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(0);
    expect(new Set(hrefs).size).toBe(hrefs.length);

    // Labeled action links are present on cards
    await expect(page.locator('.contribution-card .card-overview-link').first()).toHaveText(
      /Overview/
    );
  });

  test('supports keyword search, type/use-case filters, URL sync, and reset', async ({ page }) => {
    await page.goto('/commons/');

    const cards = page.locator('.contribution-card:visible');
    const total = await cards.count();
    expect(total).toBeGreaterThan(2);

    // Filter by type: Utilities
    await page.locator('[data-filter="type"] [data-value="utility"]').click();
    await expect(page).toHaveURL(/[?&]type=utility/);
    const utilityCount = await cards.count();
    expect(utilityCount).toBeGreaterThan(0);
    expect(utilityCount).toBeLessThan(total);

    // Inline keyword search narrows further and syncs URL
    const search = page.locator('#commons-search');
    await search.fill('Sandbox');
    await expect(page).toHaveURL(/[?&]q=Sandbox/);
    await expect(cards).toHaveCount(1);

    // Reset inline button restores full catalog and clears URL params
    const inlineReset = page.locator('#commons-reset-inline');
    await expect(inlineReset).toBeVisible();
    await inlineReset.click();

    await expect(cards).toHaveCount(total);
    await expect(search).toHaveValue('');
    await expect(page).not.toHaveURL(/[?&](q|type|audience|useCase|aiTool)=/);
  });
});

test.describe('Community hub improvements', () => {
  test('exposes inclusive paths, live Commons showcase, governance links, and newsletter signup', async ({
    page,
  }) => {
    await page.goto('/community/');

    await expect(page.locator('main h1')).toHaveText('Join the Community');
    await expect(page.locator('a[data-slack-join="community"]').first()).toBeVisible();
    await expect(page.locator('main a[href="/commons/contribute"]').first()).toBeVisible();

    // Live recently built Commons strip links to published Commons pages
    const recentCards = page.locator('.recent-card');
    await expect(recentCards).toHaveCount(3);
    for (let i = 0; i < 3; i += 1) {
      await expect(recentCards.nth(i)).toHaveAttribute('href', /^\/commons\/.+/);
    }

    // Governance docs link to actual repository markdown files
    for (const file of [
      'docs/CONTRIBUTING.md',
      'docs/EDITORIAL.md',
      'docs/GOVERNANCE.md',
      'CODE_OF_CONDUCT.md',
    ]) {
      await expect(page.locator(`main a[href$="/${file}"]`)).toBeVisible();
    }

    // Embedded newsletter signup submits with community tag
    const form = page.locator('main form[data-newsletter-signup]');
    await expect(form).toBeVisible();
    await expect(form.locator('input[name="tag"]')).toHaveValue('community');
  });
});
