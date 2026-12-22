import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
  });

  test('opens with one heading, a header and a footer', async ({ page }) => {
    await expect(page).toHaveTitle(/Open Finance OS/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Open finance. In full view.');
    await expect(page.locator('header.header')).toBeVisible();
    await expect(page.locator('footer.footer')).toBeVisible();
    for (const name of ['Where', 'When in the UAE', 'Who in the UAE']) {
      await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
    }
  });

  test('the map moves through the years and comes back to today', async ({ page }) => {
    const map = page.locator('[data-where]');
    const lit = map.locator('.mk[data-on="open"]');
    await expect(map.locator('.mk')).toHaveCount(12);
    const today = await lit.count();
    expect(today).toBeGreaterThan(5);
    const slider = page.getByLabel('Date on the map');
    await slider.fill('2016');
    await expect(lit).toHaveCount(0);
    await expect(map.locator('[data-say]')).toContainText('None of these countries');
    await slider.fill('2018.5');
    await expect(lit).toHaveCount(1);
    await expect(map.locator('[data-year]')).toHaveText('2018');
    await expect(map.locator('[data-s]')).toHaveAttribute('href', /^https:/);
    await page.getByRole('button', { name: 'Play the years' }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    await expect(lit).toHaveCount(today, { timeout: 15_000 });
    await expect(page.getByRole('button', { name: 'Play the years' })).toBeVisible();
  });

  test('a country dot shows a card on hover and keeps it on click', async ({ page }) => {
    const card = page.locator('#world-tip');
    const brazil = page.getByRole('button', { name: 'Brazil', exact: true });
    await expect(card).toBeHidden();
    await brazil.hover();
    await expect(card).toContainText('Brazil');
    await expect(card).toContainText('Customers can use it');
    await page.getByRole('heading', { level: 1 }).hover();
    await expect(card).toBeHidden();
    await brazil.click();
    await page.getByRole('heading', { level: 1 }).hover();
    await expect(card.getByRole('link')).toHaveAttribute('href', '/markets?country=BR#dates');
    await card.getByRole('button', { name: 'Close' }).click();
    await expect(card).toBeHidden();
  });

  test('a country card opens and closes from the keyboard', async ({ page }) => {
    const uae = page.getByRole('button', { name: 'UAE', exact: true });
    await uae.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#world-tip').getByRole('link')).toBeFocused();
    await expect(uae).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#world-tip')).toBeHidden();
    await expect(uae).toBeFocused();
  });

  test('a mark on the time line moves the map to its date', async ({ page }) => {
    const mark = page.locator('.ticks i[data-c="AU"]').first();
    const { x, y } = (await mark.boundingBox())!;
    await page.mouse.move(x + 1, y + 3);
    await expect(page.locator('#world-tip')).toContainText('1 Jul 2020');
    await page.mouse.click(x + 1, y + 3);
    await expect(page.locator('[data-year]')).toHaveText('2020');
    await expect(page.locator('[data-say]')).toContainText('1 Jul 2020, Australia.');
    await expect(page.locator('#world-tip').getByRole('link')).toHaveAttribute('href', /^https:/);
  });

  test('links to the UAE edition', async ({ page }) => {
    await page.getByRole('link', { name: 'Open the UAE edition' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Open finance in the UAE');
  });

  test('a calendar mark shows its date, text and source', async ({ page }) => {
    const mark = page.locator('.row', { hasText: 'Registrations' }).locator('.mark').first();
    await mark.click();
    await expect(mark).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.mark[aria-pressed="true"]')).toHaveCount(1);
    await expect(page.locator('[data-read] b')).toHaveText('Registrations.');
    await expect(page.locator('[data-read] a')).toHaveAttribute('href', /^\//);
  });

  test('the directory can be searched and filtered', async ({ page }) => {
    const rows = page.locator('.names li:visible');
    const all = await rows.count();
    expect(all).toBeGreaterThan(20);
    await page.getByRole('button', { name: /^Payments/ }).click();
    const paying = await rows.count();
    expect(paying).toBeLessThan(all);
    await expect(page.locator('#hits')).toHaveText(`Showing ${paying} of ${all}.`);
    await page.getByRole('button', { name: /^Payments/ }).click();
    await page.getByLabel('Bank, insurer or TPP').fill('mashreq');
    await expect(rows).toHaveCount(1);
    await page.getByLabel('Bank, insurer or TPP').fill('zzzz');
    await expect(page.locator('#hits')).toHaveText('No registration matches.');
    await page.getByLabel('Bank, insurer or TPP').fill('mashreq');
    await rows.first().getByRole('link').click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Mashreq');
  });

  test('lists Brazil and Australia as the next editions', async ({ page }) => {
    await expect(page.locator('#next-editions h3')).toHaveText(['Brazil', 'Australia']);
    await page.getByRole('link', { name: 'How an edition opens' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Country editions');
  });
});
