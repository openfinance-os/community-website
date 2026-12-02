import { expect, test } from '@playwright/test';

test.describe('Updates page UX improvements', () => {
  test('sorts legend by active window count, collapses tail, and supports Gulf zoom', async ({
    page,
  }) => {
    await page.goto('/updates/');

    // Legend counts in default 90-day window are strictly non-increasing
    const readVisibleLegendCounts = async () =>
      page
        .locator('.country-legend .legend-country:not([hidden]) .legend-count')
        .evaluateAll((els) => els.map((el) => Number(el.textContent?.trim() || '0')));

    const counts90 = await readVisibleLegendCounts();
    expect(counts90.length).toBeGreaterThan(8);
    expect(counts90.every((n, i) => i === 0 || counts90[i - 1] >= n)).toBe(true);

    // Tail countries are collapsed initially and expand on toggle
    const toggle = page.locator('#news-legend-toggle');
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.country-legend .legend-country:visible')).toHaveCount(8);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.country-legend .legend-country:visible')).toHaveCount(
      counts90.length
    );

    // Switching to 30 days keeps counts sorted descending
    await page
      .getByRole('group', { name: 'Map time range' })
      .getByRole('button', { name: '30 days' })
      .click();
    const counts30 = await readVisibleLegendCounts();
    expect(counts30.length).toBeGreaterThan(0);
    expect(counts30.every((n, i) => i === 0 || counts30[i - 1] >= n)).toBe(true);

    // Gulf & MENA zoom toggles data-zoom attribute on map canvas
    const zoomGroup = page.getByRole('group', { name: 'Map view' });
    await zoomGroup.getByRole('button', { name: 'Gulf & MENA' }).click();
    await expect(page.locator('.map-canvas')).toHaveAttribute('data-zoom', 'gulf');
    await expect(zoomGroup.getByRole('button', { name: 'Gulf & MENA' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('supports origin filter, keyword search, URL state, reset, and progressive pagination', async ({
    page,
  }) => {
    await page.goto('/updates/');

    // Progressive pagination shows 24 stories initially
    const visibleCards = () => page.locator('#news-grid > [data-news-type]:visible');
    await expect(visibleCards()).toHaveCount(24);
    await expect(page.locator('#news-pagination')).toBeVisible();

    // Clicking "Show more" loads another batch of 24
    await page.locator('#news-show-more').click();
    await expect(visibleCards()).toHaveCount(48);

    // Filter to Original & Digests
    const originalBtn = page.locator('.origin-filter [data-news-origin="original"]');
    await originalBtn.click();
    await expect(originalBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(/[?&]origin=original/);
    const visibleOrigins = await visibleCards().evaluateAll((els) =>
      els.map((el) => el.getAttribute('data-news-origin'))
    );
    expect(visibleOrigins.length).toBeGreaterThan(0);
    expect(visibleOrigins.every((origin) => origin !== 'external')).toBe(true);

    // Inline keyword search narrows results and syncs URL
    const search = page.locator('#news-search');
    await search.fill('AlTareq');
    await expect(page).toHaveURL(/[?&]q=AlTareq/);
    const afterSearchCount = await visibleCards().count();
    expect(afterSearchCount).toBeGreaterThan(0);

    // Non-matching search shows empty card with Reset button
    await search.fill('xyznonexistentquery999');
    await expect(page.locator('#news-filter-empty')).toBeVisible();
    await page.locator('#news-empty-reset').click();

    await expect(page.locator('#news-filter-empty')).toBeHidden();
    await expect(search).toHaveValue('');
    await expect(page).not.toHaveURL(/[?&](q|origin|type|region|country)=/);
    await expect(visibleCards()).toHaveCount(24);
  });

  test('shows country archive link and explains all-time vs 90-day count when country filtered', async ({
    page,
  }) => {
    await page.goto('/updates/?country=AE');

    await expect(page.locator('#news-results-summary')).toContainText(
      /stories for United Arab Emirates \(all time/
    );
    const archiveLink = page.locator('#news-country-archive');
    await expect(archiveLink).toBeVisible();
    await expect(archiveLink).toHaveAttribute('href', '/news/country/ae/');
  });
});
