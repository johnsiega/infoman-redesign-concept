import { test, expect } from '@playwright/test';

// The page has no separate footer: the Contact section ends it.
test('Contact ends the page with how to reach Infoman, the official site and the credit', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('footer')).toHaveCount(0);
  const contact = page.locator('#contact');
  await expect(contact).toContainText('Suite 704 State Condominium 1');
  await expect(contact.locator('a[href^="tel:"]')).toHaveCount(2);
  await expect(contact.locator('a[href="mailto:sales@infomaninc.com"]')).toHaveCount(1);
  await expect(contact.locator('a[href="https://www.infomaninc.com"]')).toHaveCount(1);
  await expect(contact).toContainText('Redesign concept by John Cedrick Siega');
});
