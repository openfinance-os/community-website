import { expect, test } from '@playwright/test';

/**
 * Every page type must hold together on a phone, a tablet and a desktop:
 * nothing wider than the screen, and no text spilling out of its own box.
 */
const widths = { phone: 360, 'large phone': 390, tablet: 820, 'small laptop': 1024, desktop: 1440 };

const routes = [
  '/',
  '/about/',
  '/ar/',
  '/back-office/',
  '/commons/',
  '/commons/data-sandbox/',
  '/community/',
  '/data-sandbox/',
  '/data-sandbox/mcp/',
  '/global/',
  '/global/eu/',
  '/learn/',
  '/learn/agentic/',
  '/learn/glossary/',
  '/learn/open-banking-vs-open-finance/',
  '/learn/open-finance-platform/',
  '/learn/consent-management/',
  '/learn/api-guide/',
  '/ar/learn/questions/',
  '/learn/tpp-guide/',
  '/news/',
  '/news/2026-11-02-uae-open-finance-v2-2-deadline/',
  '/newsletter/',
  '/observatory/',
  '/observatory/briefing/',
  '/observatory/coverage/',
  '/observatory/participants/',
  '/observatory/data/',
  '/observatory/sandbox/',
  '/observatory/watch/',
  '/observatory/watch/changes/',
  '/observatory/watch/flows/',
  '/updates/',
];

/** Text drawn past the edge of the nearest box with a border or a background. */
function spilledText() {
  const spills: string[] = [];
  const screen = document.documentElement.clientWidth;
  for (const el of document.body.querySelectorAll<HTMLElement>('*')) {
    if (el.closest('svg') || !el.checkVisibility({ visibilityProperty: true })) continue;
    const text = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent!.trim());
    if (!text.length || el.getBoundingClientRect().width <= 1) continue;
    let left = Infinity;
    let right = -Infinity;
    const range = document.createRange();
    for (const node of text) {
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        left = Math.min(left, rect.left);
        right = Math.max(right, rect.right);
      }
    }
    for (let box: HTMLElement | null = el; box; box = box.parentElement) {
      const style = getComputedStyle(box);
      // Regions that scroll, and labels that end in an ellipsis, are meant to be wider.
      if (/auto|scroll/.test(style.overflowX) || style.textOverflow === 'ellipsis') break;
      if (style.position === 'fixed') break;
      const rect = box.getBoundingClientRect();
      const drawn =
        box === document.body ||
        parseFloat(style.borderRightWidth) > 0 ||
        style.backgroundColor !== 'rgba(0, 0, 0, 0)';
      if (!drawn || rect.width <= 1) continue;
      const edge = box === document.body ? screen : rect.right;
      const start = box === document.body ? 0 : rect.left;
      if (right > edge + 1 || left < start - 1)
        spills.push(`"${text[0].textContent!.trim().slice(0, 50)}" leaves ${box.className}`);
      break;
    }
  }
  return spills;
}

for (const [device, width] of Object.entries(widths)) {
  test(`pages fit a ${device} (${width}px)`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: width < 700 ? 844 : 1100 });
    for (const route of routes) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect.soft(pageWidth, `${route} is wider than the screen`).toBeLessThanOrEqual(width);
      expect.soft(await page.evaluate(spilledText), route).toEqual([]);
    }
  });
}

test('the homepage directory card keeps its count clear of its figures', async ({ page }) => {
  for (const width of [390, 540, 768, 820, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 1100 });
    await page.goto('/');
    const gap = await page.evaluate(() => {
      const panel = document.querySelector('.directory-art')!;
      const figures = panel.querySelector('.stat-list')!.getBoundingClientRect().left;
      const range = document.createRange();
      const right = [...panel.querySelectorAll('.hero-stat > span, .hero-stat > small')].map(
        (el) => {
          range.selectNodeContents(el);
          return range.getBoundingClientRect().right;
        }
      );
      return figures - Math.max(...right);
    });
    expect.soft(gap, `${width}px`).toBeGreaterThanOrEqual(0);
  }
});

// Safari counts an icon with a percentage max-width as 0px wide when it sizes the
// pill or label around it, and the text spills out by the width of the icon. The
// browsers these tests run in do not, so check for the cause.
test('icons beside text have no percentage max-width', async ({ page }) => {
  for (const route of ['/', '/observatory/', '/community/', '/data-sandbox/']) {
    await page.goto(route);
    const icons = await page.evaluate(() =>
      [...document.querySelectorAll('svg')]
        .filter((svg) => getComputedStyle(svg).maxWidth.includes('%'))
        .map((svg) => svg.parentElement!.className)
    );
    expect.soft(icons, route).toEqual([]);
  }
});
