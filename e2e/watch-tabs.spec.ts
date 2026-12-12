import { test, expect } from '@playwright/test';

const tabLink = (page: import('@playwright/test').Page, name: string) =>
  page.locator('.watch-page .nav').getByRole('link', { name, exact: true });

test.describe('Watch sections as tabs', () => {
  test('opens on Overview with Economics folded in, one section at a time', async ({ page }) => {
    await page.goto('/observatory/watch/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.locator('#overview')).toBeVisible();
    await expect(page.locator('#economics')).toBeVisible();
    await expect(page.locator('#alerts')).toBeVisible();
    for (const id of ['standards', 'compliance', 'adoption', 'operations']) {
      await expect(page.locator(`#${id}`)).toBeHidden();
    }
    await expect(tabLink(page, 'Overview')).toHaveAttribute('aria-current', 'true');
    await expect(tabLink(page, 'Economics')).toHaveCount(0);
  });

  test('switching tabs updates the URL, focus and the back button', async ({ page }) => {
    await page.goto('/observatory/watch/');
    await tabLink(page, 'Operations').click();
    await expect(page).toHaveURL(/#operations$/);
    await expect(page.locator('#operations')).toBeVisible();
    await expect(page.locator('#overview')).toBeHidden();
    await expect(page.locator('#operations h2')).toBeFocused();
    await expect(tabLink(page, 'Operations')).toHaveAttribute('aria-current', 'true');
    await page.goBack();
    await expect(page.locator('#overview')).toBeVisible();
    await expect(page.locator('#operations')).toBeHidden();
  });

  test('a deep link opens its tab and lands below the sticky bars', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/observatory/watch/#observed-reliability');
    const card = page.locator('#observed-reliability');
    await expect(card).toBeVisible();
    await expect
      .poll(async () => {
        const nav = await page.locator('.watch-page .nav').boundingBox();
        const box = await card.boundingBox();
        return box!.y >= nav!.y + nav!.height - 1 && box!.y < 900;
      })
      .toBe(true);
  });

  test('hero readouts open their section in view', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/observatory/watch/');
    await page.locator('.watch-readouts a[href="#standards"]').click();
    await expect(page.locator('#standards')).toBeVisible();
    await expect(page.locator('#standards h2')).toBeInViewport();
  });

  test('the tab bar stays reachable below the site header after scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/observatory/watch/#operations');
    await page.evaluate(() => window.scrollBy(0, 1500));
    await expect
      .poll(async () => {
        const header = await page.locator('header.header').boundingBox();
        const nav = await page.locator('.watch-page .nav').boundingBox();
        return nav!.y >= header!.y + header!.height - 1;
      })
      .toBe(true);
    await tabLink(page, 'Adoption').click();
    await expect(page.locator('#adoption')).toBeVisible();
  });

  test('summary links from the briefing open the right tab', async ({ page }) => {
    await page.goto('/observatory/watch/#compliance');
    await expect(page.locator('#compliance')).toBeVisible();
    await expect(page.locator('#overview')).toBeHidden();
    await page.goto('/observatory/watch/#alerts');
    await expect(page.locator('#alerts')).toBeVisible();
  });

  test('print shows every section', async ({ page }) => {
    await page.goto('/observatory/watch/');
    await page.emulateMedia({ media: 'print' });
    for (const id of ['overview', 'standards', 'compliance', 'adoption', 'operations']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
  });

  test('fits a phone without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/observatory/watch/#operations');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test('the new-alerts marker in the tab bar opens the alerts from any tab', async ({ page }) => {
  await page.goto('/observatory/watch/#adoption');
  await page.locator('.watch-page .nav .ping').click();
  await expect(page.locator('#alerts')).toBeVisible();
  await expect(page.locator('#alerts')).toBeInViewport();
});

test('on a phone the active tab is scrolled into the tab bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/observatory/watch/#operations');
  const active = page.locator('.watch-page .nav [aria-current="true"]');
  await expect(active).toHaveText('Operations');
  const box = await active.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
});

test('Overview lands on its weekly summary, not past it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/observatory/watch/#operations');
  await tabLink(page, 'Overview').click();
  await expect(page.locator('.watch-page .card.week')).toBeInViewport();
  await expect(page.locator('.watch-page .head')).toBeFocused();
});

test('a hero readout moves keyboard focus into the section it opens', async ({ page }) => {
  await page.goto('/observatory/watch/');
  await page.locator('.watch-readouts a[href="#operations"]').first().click();
  await expect(page.locator('#operations h2')).toBeFocused();
});

test('hidden tabs stay findable with the browser find-in-page', async ({ page }) => {
  await page.goto('/observatory/watch/');
  await expect(page.locator('#operations')).toHaveAttribute('hidden', 'until-found');
  await page.locator('#operations').evaluate((el) => el.dispatchEvent(new Event('beforematch')));
  await expect(page.locator('#operations')).toBeVisible();
  await expect(page).toHaveURL(/#operations$/);
});

test('a modified click on a tab is left to the browser', async ({ page }) => {
  await page.goto('/observatory/watch/');
  const prevented = await page.evaluate(() => {
    const a = document.querySelector('.nav a[href="#operations"]') as HTMLAnchorElement;
    const e = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
    a.addEventListener('click', (ev) => ev.preventDefault(), { once: true });
    const before = location.hash;
    a.dispatchEvent(e);
    return { hash: location.hash, before };
  });
  expect(prevented.hash).toBe(prevented.before);
  await expect(page.locator('#operations')).toBeHidden();
});
