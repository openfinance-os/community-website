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
});
