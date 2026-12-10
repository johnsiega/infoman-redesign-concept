import { test, expect } from '@playwright/test';
import { routes } from './routes';

const ADDRESS_START = 'Suite 704 State Condominium 1';

for (const route of routes) {
  test(`/${route} footer shows how to reach Infoman and links to the official site`, async ({ page }) => {
    await page.goto(route);
    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText(ADDRESS_START);
    await expect(footer.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(footer.locator('a[href="mailto:sales@infomaninc.com"]')).toHaveCount(1);
    await expect(footer.locator('a[href="https://www.infomaninc.com"]')).toHaveCount(1);
  });
}
