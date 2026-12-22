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
