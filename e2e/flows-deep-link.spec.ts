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
