import { expect, test } from '@playwright/test';

test('homepage strip links out to the arcade and explains every answer', async ({ page }) => {
  await page.goto('/');
  const strip = page.getByRole('region', { name: 'How well do you know Open Finance?' });
  await expect(strip.getByRole('link', { name: /Play the game/ })).toHaveAttribute(
    'href',
    'https://arcade.openfinance-os.org/?src=home'
  );
  await strip.getByText('Try a question first').click();
  const answers = strip.getByRole('button');
  await expect(answers).toHaveCount(3);
  const seen = new Set<string>();
  for (const answer of await answers.all()) {
    await answer.click();
    await expect(answer).toHaveAttribute('aria-pressed', 'true');
    seen.add((await strip.getByRole('status').textContent()) ?? '');
  }
  expect(seen.size).toBe(3);
  expect(seen.has('')).toBe(false);
});

for (const width of [360, 390, 1024, 1280]) {
  test(`the falcon in the header opens the arcade at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/learn');
    const falcon = page.locator('header').getByRole('link', { name: /arcade game/ });
    await expect(falcon).toBeVisible();
    await expect(falcon).toHaveAttribute('href', 'https://arcade.openfinance-os.org/?src=header');
    const inner = page.locator('.header-inner');
    expect(await inner.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
}

test('the falcon rests after a few flaps and stays still with reduced motion', async ({ page }) => {
  const flaps = () =>
    page
      .locator('.arcade-falcon .wing')
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return [style.animationName, style.animationIterationCount];
      });
  await page.goto('/learn');
  expect((await flaps())[1]).toBe('6');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await flaps())[0]).toBe('none');
});
