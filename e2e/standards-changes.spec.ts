import { test, expect } from '@playwright/test';

const PAGE = '/observatory/watch/changes/';
const visible = (page: import('@playwright/test').Page) => page.locator('li.item:visible');

test.describe('Standards changes page', () => {
  test('shows every entry by default and keeps the default URL clean', async ({ page }) => {
    await page.goto(PAGE);
    const all = await page.locator('li.item').count();
    expect(all).toBeGreaterThan(40);
    await expect(visible(page)).toHaveCount(all);
    await expect(page).toHaveURL(/\/changes\/$/);
    await expect(page.locator('#summary')).toContainText(`${all} changes`);
  });

  test('role, baseline and hub release narrow the list and go into the URL', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('input[name="role"][value="lfi"]').check({ force: true });
    await expect(page).toHaveURL(/\?role=lfi$/);
    for (const aud of await visible(page).evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-aud'))
    ))
      expect(aud).toContain('lfi');

    await page.locator('#from').selectOption('v2.2-rc1');
    await expect(page).toHaveURL(/role=lfi&from=v2.2-rc1$/);
    const versions = await page
      .locator('li.item[data-kind="v22"]:visible, li.item[data-kind="errata"]:visible')
      .evaluateAll((els) => els.map((e) => e.getAttribute('data-version')));
    expect(versions.length).toBeGreaterThan(0);
    expect(new Set(versions)).toEqual(new Set(['v2.2-rc2']));
    await expect(page.locator('section[data-grp="errata"] .empty')).toBeVisible();

    const latest = await page.locator('#hub option').nth(1).getAttribute('value');
    await page.locator('#hub').selectOption(latest!);
    await expect(page.locator('section[data-grp="hub"] .empty')).toBeVisible();
  });

  test('a shared link opens the same view and bad values are dropped', async ({ page }) => {
    await page.goto(`${PAGE}?role=tpp&from=v2.1-errata2&family=pay&hide=nochange`);
    await expect(page.locator('input[name="role"][value="tpp"]')).toBeChecked();
    await expect(page.locator('#from')).toHaveValue('v2.1-errata2');
    await expect(page.locator('input[name="family"][value="pay"]')).toBeChecked();
    await expect(page.locator('input[name="nochange"][value="hide"]')).toBeChecked();
    for (const fam of await visible(page).evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-fam'))
    ))
      expect(fam).toContain('pay');

    await page.goto(`${PAGE}?role=nobody&from=v9&family=zzz`);
    await expect(page).toHaveURL(/\/changes\/$/);

    await page.goto(`${PAGE}?family=acct`);
    await expect(page.locator('input[name="family"][value="acct"]')).toBeChecked();
    await expect(page.locator('.fams')).toContainText('Account Opening');
    for (const fam of await visible(page).evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-fam'))
    ))
      expect(fam).toContain('acct');
  });

  test('hiding "no change required" removes only entries Nebras clears for that side', async ({
    page,
  }) => {
    await page.goto(`${PAGE}?role=tpp`);
    const before = await visible(page).count();
    const cleared = await page.locator('li.item[data-nochange~="tpp"]:visible').count();
    expect(cleared).toBeGreaterThan(0);
    await page.locator('input[name="nochange"][value="hide"]').check({ force: true });
    await expect(page).toHaveURL(/role=tpp&hide=nochange$/);
    await expect(visible(page)).toHaveCount(before - cleared);
    await expect(page.locator('li.item[data-src="specs"]:visible').first()).toBeVisible();
  });

  test('every entry links to its Nebras source', async ({ page }) => {
    await page.goto(PAGE);
    const hrefs = await page
      .locator('li.item a.src')
      .evaluateAll((els) => els.map((a) => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(40);
    for (const h of hrefs) expect(h).toMatch(/^https:\/\/nebras-open-finance\.com\//);
  });

  test('is listed in the Observatory pills and linked from the Watch', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.locator('nav[aria-label="Observatory"] [aria-current="page"]')).toHaveText(
      'Changes'
    );
    await page.goto('/observatory/watch/');
    await expect(page.locator('.watch-page a[href="/observatory/watch/changes/"]')).toHaveCount(1);
  });

  test('fits a phone without sideways scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${PAGE}?role=lfi`);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('Standards changes without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('still lists every entry', async ({ page }) => {
    await page.goto(PAGE);
    const all = await page.locator('li.item').count();
    await expect(visible(page)).toHaveCount(all);
  });
});
