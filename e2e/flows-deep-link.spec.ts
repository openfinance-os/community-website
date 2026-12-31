import { test, expect } from '@playwright/test';

test.describe('Who calls whom deep links', () => {
  test('choosing a participant or call type updates the URL', async ({ page }) => {
    await page.goto('/observatory/watch/flows/');
    await page.locator('#flows-select').selectOption('tpp:lean-tech');
    await expect(page).toHaveURL(/\?focus=tpp%3Alean-tech$/);

    await page.locator('input[name="flows-mode"][value="payment"]').check({ force: true });
    await expect(page).toHaveURL(/focus=tpp%3Alean-tech&calls=payment$/);

    await page.locator('#flows-reset').click();
    await expect(page).toHaveURL(/\/observatory\/watch\/flows\/\?calls=payment$/);
  });

  test('a shared link opens the same view', async ({ page }) => {
    await page.goto('/observatory/watch/flows/?focus=tpp:lean-tech&calls=payment');
    await expect(page.locator('#flows-select')).toHaveValue('tpp:lean-tech');
    await expect(page.locator('input[name="flows-mode"][value="payment"]')).toBeChecked();
    await expect(page.locator('#flows-panel .title')).toHaveText('Lean Tech');
  });

  test('the segment switch filters LFI keys and is kept in the URL', async ({ page }) => {
    await page.goto('/observatory/watch/flows/');
    await page.locator('input[name="flows-seg"][value="business"]').check({ force: true });
    await expect(page).toHaveURL(/\?segment=business$/);
    await expect(page.locator('#flows-select option[value="lfi:uae-wioretail"]')).toBeDisabled();
    await expect(page.locator('#flows-select option[value="lfi:uae-wiosme"]')).toBeEnabled();

    await page.goto('/observatory/watch/flows/?segment=business&focus=lfi:uae-wioretail');
    await expect(page.locator('#flows-select')).toHaveValue('');
    await expect(page).toHaveURL(/\?segment=business$/);
  });

  test('segment and call type combine, bad values are dropped, All re-enables keys', async ({
    page,
  }) => {
    await page.goto('/observatory/watch/flows/?segment=nonsense&calls=payment');
    await expect(page).toHaveURL(/\?calls=payment$/);
    await expect(page.locator('input[name="flows-seg"][value="all"]')).toBeChecked();

    await page.locator('input[name="flows-seg"][value="retail"]').check({ force: true });
    await expect(page).toHaveURL(/calls=payment&segment=retail$/);
    await expect(page.locator('#flows-panel .big small')).toHaveText(
      'payment API calls to retail keys'
    );
    await expect(page.locator('#flows-select option[value="lfi:uae-adibrt"]')).toBeDisabled();

    await page.locator('input[name="flows-seg"][value="all"]').check({ force: true });
    await expect(page.locator('#flows-select option[value="lfi:uae-adibrt"]')).toBeEnabled();
  });
});

test.describe('Who calls whom note chips', () => {
  test('a chip opens its note, opening another closes it, Escape closes', async ({ page }) => {
    await page.goto('/observatory/watch/flows/');
    const chips = page.locator('.note-chip');
    await expect(chips).toHaveCount(2);
    const pops = page.locator('.note-pop');
    await expect(pops.first()).toBeHidden();
    await chips.nth(0).locator('summary').click();
    await expect(pops.nth(0)).toBeVisible();
    await expect(pops.nth(0)).toContainText('not a count of payments');
    // The open note covers the row below, so reach the second chip by keyboard.
    await chips.nth(1).locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(pops.nth(1)).toBeVisible();
    await expect(pops.nth(0)).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(pops.nth(1)).toBeHidden();
    await expect(chips.nth(1).locator('summary')).toBeFocused();
    await chips.nth(0).locator('summary').click();
    await page.locator('h1').click();
    await expect(pops.nth(0)).toBeHidden();
  });
});

test.describe('Who calls whom client notes', () => {
  test('the note on who is behind Lean shows only while Lean is selected', async ({ page }) => {
    await page.goto('/observatory/watch/flows/');
    const note = page.locator('#behind-lean-tech');
    const select = page.locator('#flows-select');
    await expect(page.locator('#flows-panel .kicker')).toHaveText('All participants');
    await expect(note).toBeHidden();

    await select.selectOption('tpp:lean-tech');
    await expect(note).toBeVisible();
    const other = page.locator('#flows-select option[value^="tpp:"]:not([value="tpp:lean-tech"])');
    await select.selectOption((await other.first().getAttribute('value'))!);
    await expect(note).toBeHidden();

    await select.selectOption('tpp:lean-tech');
    await page.locator('#flows-reset').click();
    await expect(note).toBeHidden();
  });

  test('a link straight to the note selects Lean and opens it', async ({ page }) => {
    await page.goto('/observatory/watch/flows/#behind-lean-tech');
    await expect(page.locator('#flows-select')).toHaveValue('tpp:lean-tech');
    await expect(page.locator('#behind-lean-tech')).toBeInViewport();
  });

  test('without JavaScript the note stays readable', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/observatory/watch/flows/');
    await expect(page.locator('#behind-lean-tech')).toBeVisible();
    await context.close();
  });
});
