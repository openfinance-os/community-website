import { test, expect } from '@playwright/test';

test.describe('Site Navigation', () => {
  test('should navigate from homepage to observatory', async ({ page }) => {
    await page.goto('/');

    // Find and click observatory link
    const observatoryLink = page.getByRole('link', { name: /observatory/i });
    await observatoryLink.first().click();

    await expect(page).toHaveURL(/.*observatory/);
  });

  test('should navigate from homepage to learn', async ({ page }) => {
    await page.goto('/');

    // Find and click learn link
    const learnLink = page.getByRole('link', { name: /learn|resources|guide/i });
    await learnLink.first().click();

    await expect(page).toHaveURL(/.*learn/);
  });

  test('should navigate from homepage to news', async ({ page }) => {
    await page.goto('/');

    const updatesLink = page.getByRole('link', { name: 'News', exact: true });
    await updatesLink.first().click();

    await expect(page).toHaveURL(/\/updates\/?$/);
  });

  test('should have working logo link to homepage', async ({ page }) => {
    await page.goto('/observatory');

    // Click on logo/brand to go home (target main site header, not card headers)
    const logoLink = page.locator('header.header a').first();
    await logoLink.click();

    await expect(page).toHaveURL('/');
  });

  test('header navigation should be consistent across pages', async ({ page }) => {
    const pages = ['/', '/observatory', '/news', '/learn'];

    for (const pagePath of pages) {
      await page.goto(pagePath);
      // Target main site header specifically (class="header"), not card-headers
      const header = page.locator('header.header');
      await expect(header).toBeVisible();

      // Should have navigation links
      const navLinks = header.locator('a');
      const count = await navLinks.count();
      expect(count).toBeGreaterThan(0);
    }
  });

  test('footer should be consistent across pages', async ({ page }) => {
    const pages = ['/', '/observatory', '/news'];

    for (const pagePath of pages) {
      await page.goto(pagePath);
      // Target main site footer specifically (class="footer"), not card-footers
      const footer = page.locator('footer.footer');
      await expect(footer).toBeVisible();
    }
  });
});

test.describe('Observatory submenu', () => {
  test('desktop: keyboard opens the data pages and reaches Who calls whom', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Observatory pages' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#observatory-menu')).toBeHidden();

    await page.locator('.nav-link--menu').first().focus();
    await page.keyboard.press('ArrowDown');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#observatory-menu a').first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(
      page.locator('#observatory-menu a[href="/observatory/watch/flows/"]')
    ).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.locator('#observatory-menu')).toBeVisible();
    await page.locator('#observatory-menu a[href="/observatory/watch/flows/"]').click();
    await expect(page).toHaveURL(/\/observatory\/watch\/flows\/$/);
    await expect(
      page.locator('#observatory-menu a[href="/observatory/watch/flows/"]')
    ).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('nav[aria-label="Observatory"] [aria-current="page"]')).toHaveText(
      'Who calls whom'
    );
  });

  test('desktop: Observatory link still goes to the directory', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/updates');
    await page.locator('.nav-link--menu').first().click();
    await expect(page).toHaveURL(/\/observatory\/?$/);
  });

  test('desktop: hover opens, Escape dismisses, a click pins, Tab out closes', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Observatory pages' });
    const panel = page.locator('#observatory-menu');

    await page.locator('.nav-link--menu').first().hover();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();

    // Hover then click keeps it open; moving away leaves it open until an outside click.
    await page.mouse.move(0, 400);
    await toggle.hover();
    await expect(panel).toBeVisible();
    await toggle.click();
    await expect(panel).toBeVisible();
    await page.mouse.click(5, 600);
    await expect(panel).toBeHidden();

    // Keyboard: Enter opens, arrows and Home/End move, Tab out of the last link closes.
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    const links = panel.locator('a');
    await page.keyboard.press('ArrowDown');
    await expect(links.first()).toBeFocused();
    await page.keyboard.press('End');
    await expect(links.last()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(links.first()).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(links.last()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(links.first()).toBeFocused();
    await links.last().focus();
    await page.keyboard.press('Tab');
    await expect(panel).toBeHidden();
  });

  for (const width of [1024, 1280, 1440]) {
    test(`desktop: header and every submenu fit at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await expect(page.locator('.nav-desktop')).toBeVisible();
      const fits = await page.evaluate(() => {
        const inner = document.querySelector('.header-inner') as HTMLElement;
        const nav = document.querySelector('.nav-desktop')!.getBoundingClientRect();
        const actions = document.querySelector('.header-actions')!.getBoundingClientRect();
        const logo = document.querySelector('.logo-icon')!.getBoundingClientRect();
        return {
          noOverflow: inner.scrollWidth <= inner.clientWidth,
          noOverlap: nav.right <= actions.left,
          logo: Math.round(logo.width),
        };
      });
      expect(fits).toEqual({ noOverflow: true, noOverlap: true, logo: 34 });

      for (const name of ['Observatory', 'Learn', 'Community']) {
        await page.getByRole('button', { name: `${name} pages` }).click();
        const panel = page.locator(`#${name.toLowerCase()}-menu`);
        await expect(panel).toBeVisible();
        const box = (await panel.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        await page.keyboard.press('Escape');
      }
    });
  }

  test('desktop: five primary links, a Subscribe button and one open menu at a time', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('.nav-desktop .nav-list > li > a.nav-link')).toHaveText([
      'Observatory',
      'Learn',
      'Data Sandbox',
      'News',
      'Community',
    ]);
    await expect(page.locator('.header-actions a.nav-cta')).toHaveAttribute('href', '/newsletter');

    await page.getByRole('button', { name: 'Learn pages' }).click();
    await expect(page.locator('#learn-menu')).toBeVisible();
    await page.getByRole('button', { name: 'Community pages' }).click();
    await expect(page.locator('#community-menu')).toBeVisible();
    await expect(page.locator('#learn-menu')).toBeHidden();

    await page.locator('#community-menu a[href="/commons"]').click();
    await expect(page).toHaveURL(/\/commons\/?$/);
    await expect(page.locator('.nav-desktop .nav-link.active')).toHaveText('Community');

    await page.goto('/global');
    await expect(page.locator('.nav-desktop .nav-link.active')).toHaveText('Learn');
    await expect(page.locator('#learn-menu a[href="/global"]')).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  test('pill row matches the submenu and scrolls in one row on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/observatory/coverage/');
    const pills = page.locator('nav[aria-label="Observatory"] a');
    await expect(pills).toHaveText([
      'Ecosystem Watch',
      'Who calls whom',
      'Weekly briefing',
      'Production',
      'Sandbox',
      'Compare',
      'Datasets',
      'Methodology',
    ]);
    const menuHrefs = await page
      .locator('#observatory-menu a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    const pillHrefs = await pills.evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(pillHrefs).toEqual(menuHrefs);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/observatory/coverage/');
    const row = await page.locator('nav[aria-label="Observatory"]').evaluate((nav) => {
      const tops = [...nav.querySelectorAll('a')].map((a) =>
        Math.round(a.getBoundingClientRect().top)
      );
      const current = nav.querySelector('[aria-current="page"]')!.getBoundingClientRect();
      return {
        oneRow: new Set(tops).size === 1,
        scrolls: nav.scrollWidth > nav.clientWidth,
        currentInView: current.left >= 0 && current.right <= window.innerWidth,
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    expect(row).toEqual({ oneRow: true, scrolls: true, currentInView: true, pageOverflow: false });
  });

  test('production Observatory page points to Who calls whom above the directory', async ({
    page,
  }) => {
    await page.goto('/observatory/');
    const teaser = page.locator('.flows-teaser');
    await expect(teaser).toContainText('public API log');
    await expect(teaser).toContainText('not proof of commercial go-live');
    await teaser.getByRole('link', { name: /See who calls whom/ }).click();
    await expect(page).toHaveURL(/\/observatory\/watch\/flows\/$/);
    await page.goto('/observatory/sandbox');
    await expect(page.locator('.flows-teaser')).toHaveCount(0);
  });

  test('mobile: Observatory pages sit in a collapsible sub-list', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    const sub = page.locator('#observatory-menu-mobile');
    await expect(sub).toBeHidden();
    await page.locator('.nav-mobile-sub-toggle[aria-controls="observatory-menu-mobile"]').click();
    await expect(sub).toBeVisible();
    await sub.getByRole('link', { name: /Who calls whom/ }).click();
    await expect(page).toHaveURL(/\/observatory\/watch\/flows\/$/);

    // On an Observatory page the sub-list starts open.
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await expect(sub).toBeVisible();
  });
});
