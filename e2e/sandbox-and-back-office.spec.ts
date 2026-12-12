import { test, expect } from '@playwright/test';

test('homepage teasers lead to the sample explorer and the back-office page', async ({ page }) => {
  await page.goto('/');
  const teaser = page.locator('.sandbox-teaser');
  await expect(teaser.getByRole('tabpanel')).toContainText('SYNTHETIC — Open Finance Data Sandbox');
  await teaser.getByRole('tab', { name: 'Omar' }).click();
  await expect(teaser.getByRole('tabpanel')).toContainText('persona:motor_comprehensive_mid');
  await expect(teaser.getByRole('link', { name: /Explore sample data/ })).toHaveAttribute(
    'href',
    '/data-sandbox'
  );
  await expect(
    page.locator('.bo-teaser').getByRole('link', { name: /See the back-office requirements/ })
  ).toHaveAttribute('href', '/back-office');
});

test('sample explorer switches persona and payload and keeps the watermark', async ({ page }) => {
  await page.goto('/data-sandbox/');
  const explorer = page.locator('[data-sandbox-explorer]');
  await expect(explorer.locator('.sbx-watermark:visible')).toContainText(
    'persona:salaried_expat_mid lfi:median seed:4729'
  );

  await explorer.getByRole('tab', { name: 'Transactions' }).click();
  await expect(explorer.locator('.sbx-view:visible')).toContainText('SAL/PAYROLL');

  await explorer.getByRole('tab', { name: /Karim/ }).click();
  await expect(explorer.locator('.sbx-watermark:visible')).toContainText(
    'persona:sme_cash_heavy lfi:median seed:6308'
  );
  const open = explorer.getByRole('link', { name: /Open Karim in the full sandbox/ });
  await expect(open).toHaveAttribute('href', /persona=sme_cash_heavy&lfi=median&seed=6308/);

  // The readable view and the wire JSON sit side by side for the open payload.
  const view = explorer.locator('.sbx-view:visible');
  await expect(view.getByText('What the customer shared')).toBeVisible();
  await expect(view.locator('pre')).toContainText('"_watermark": "SYNTHETIC');
  await expect(explorer.getByRole('link', { name: /35 more customers/ })).toHaveAttribute(
    'href',
    'https://data-sandbox.openfinance-os.org/'
  );

  // No registry install commands until the packages are published.
  await expect(page.locator('main')).not.toContainText(/npm install|pip install/);
});

test('sandbox page compares one payment across the three completeness profiles', async ({
  page,
}) => {
  await page.goto('/data-sandbox/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Meet your first Open Finance customer'
  );
  const profiles = page.locator('.profiles .prof');
  await expect(profiles).toHaveCount(3);
  await expect(profiles.nth(0)).toContainText('Rich');
  await expect(profiles.nth(0)).not.toContainText('not sent');
  await expect(profiles.nth(0)).toContainText('MerchantName');
  await expect(profiles.nth(2)).toContainText('Sparse');
  await expect(profiles.nth(2).locator('.fields .off')).not.toHaveCount(0);
  // The same amount on every card: it is one transaction, not three.
  const amounts = await profiles.locator('.amt').allTextContents();
  expect(new Set(amounts).size).toBe(1);

  // The homepage links here for the MCP address.
  await expect(page.locator('#mcp')).toContainText('https://mcp.openfinance-os.org/mcp');
  await expect(page.locator('.close')).toContainText('not the official API Hub sandbox');
});

for (const width of [390, 1024, 1440]) {
  test(`sandbox page fits a ${width}px viewport without sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/data-sandbox/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('back-office page filters requirements by role', async ({ page }) => {
  await page.goto('/back-office/');
  const first = page.locator('.area').first();
  await expect(first.getByRole('heading', { name: 'As an LFI' })).toBeVisible();
  await expect(first.getByRole('heading', { name: 'As a TPP' })).toBeVisible();

  await page.getByRole('button', { name: 'TPP', exact: true }).click();
  await expect(first.getByRole('heading', { name: 'As an LFI' })).toBeHidden();
  await expect(first.getByRole('heading', { name: 'As a TPP' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'TPP', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('back-office page offers a walkthrough by email, collecting nothing on the site', async ({
  page,
}) => {
  await page.goto('/back-office/');
  const links = page.locator('a[data-enquiry]');
  await expect(links).toHaveCount(2);
  for (const href of await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))) {
    expect(href).toMatch(/^mailto:contact@middleleap\.com\?subject=/);
  }
  await expect(page.locator('#walkthrough form')).toHaveCount(0);
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'Back Office' }).first()
  ).toHaveAttribute('href', '/back-office');
});

test('back-office page shows screens from the working demo, each with alt text', async ({
  page,
}) => {
  await page.goto('/back-office/');
  const shots = page.locator('.bo-screens img');
  await expect(shots).toHaveCount(3);
  for (const img of await shots.all()) {
    await expect(img).toHaveAttribute('alt', /.{40,}/);
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1600);
  }
});
