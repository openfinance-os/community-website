import { test, expect } from '@playwright/test';

test.describe('Country editions', () => {
  test('the UAE edition can be searched and filtered', async ({ page }) => {
    await page.goto('/markets/uae/');
    const names = page.locator('.who li:visible');
    const all = await names.count();
    expect(all).toBeGreaterThan(20);
    await page.getByRole('button', { name: /^Insurance/ }).click();
    expect(await names.count()).toBeLessThan(all);
    await page.getByRole('button', { name: /^Insurance/ }).click();
    await page.getByPlaceholder('Try Mashreq').fill('zzzz');
    await expect(page.locator('[data-more]')).toHaveText('No name matches.');
    await page.getByPlaceholder('Try Mashreq').fill('mashreq');
    await names.first().getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Mashreq');
  });

  test('drafts are named as next, and are not in the build', async ({ page, request }) => {
    await page.goto('/markets/uae/');
    const bar = page.getByRole('navigation', { name: 'Country editions' });
    await expect(bar).toContainText('Next: Brazil, then Australia');
    await expect(bar.getByRole('link', { name: 'Compare countries' })).toHaveCount(0);
    for (const slug of ['brazil', 'australia', 'compare', 'from-your-market']) {
      expect((await request.get(`/markets/${slug}/`)).status()).toBe(404);
    }
  });

  test('the list of dates opens on one country from a link, and can be changed', async ({
    page,
  }) => {
    await page.goto('/markets/?country=BR#dates');
    const rows = page.locator('[data-row]:visible');
    await expect(rows.first()).toContainText('Brazil');
    const brazil = await rows.count();
    await page.getByLabel('Show').selectOption('');
    expect(await rows.count()).toBeGreaterThan(brazil);
  });
});
