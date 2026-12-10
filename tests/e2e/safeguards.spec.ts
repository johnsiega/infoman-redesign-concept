import { test, expect } from '@playwright/test';
import { routes } from './routes';

test('exactly the option A pages are built', () => {
  expect(routes).toEqual(['', 'careers/', 'contact/', 'solutions/']);
});

for (const route of routes) {
  test.describe(`/${route}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route);
    });

    test('shows the unofficial-concept banner with a link to the official site', async ({ page }) => {
      const banner = page.getByRole('region', { name: 'Concept notice' });
      await expect(banner).toContainText(
        'Unofficial redesign concept by John Cedrick Siega. Not affiliated with or endorsed by Information Managers, Inc. Visit the official site: infomaninc.com',
      );
      await expect(banner.getByRole('link', { name: 'infomaninc.com', exact: true }))
        .toHaveAttribute('href', 'https://www.infomaninc.com');
    });

    test('tab title ends with (Concept)', async ({ page }) => {
      await expect(page).toHaveTitle(/\(Concept\)$/);
    });

    test('tells search engines not to index or follow', async ({ page }) => {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });
  });
}

test('robots.txt disallows everything', async ({ request }) => {
  const res = await request.get('robots.txt');
  expect(res.status()).toBe(200);
  expect((await res.text()).replace(/\r/g, '')).toMatch(/^User-agent: \*\nDisallow: \/$/m);
});
