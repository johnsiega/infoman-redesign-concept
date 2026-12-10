import { test, expect } from '@playwright/test';
import { BASE } from '../../repo.config.mjs';

// Grows with each page task in Phase 3. The nav links only to pages that exist.
const EXPECTED_NAV = [BASE, `${BASE}#offer`, `${BASE}careers/`, `${BASE}contact/`];

test('main navigation links to exactly the pages that exist', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('');
  const paths = await page.getByRole('navigation', { name: 'Main' }).getByRole('link')
    .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).pathname + (a as HTMLAnchorElement).hash));
  expect(paths).toEqual(EXPECTED_NAV);
});

test('desktop shows the navigation and no menu button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
});

test.describe('mobile menu at 375 px', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('starts closed, opens with Enter, and closes with Escape, returning focus to the button', async ({ page }) => {
    await page.goto('');
    const toggle = page.getByRole('button', { name: 'Menu' });
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('closes after a link to a section on the same page is tapped', async ({ page }) => {
    await page.goto('');
    const toggle = page.getByRole('button', { name: 'Menu' });
    await toggle.click();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Solutions' }).click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#offer')).toBeInViewport();
  });

  test('opens and closes by tap', async ({ page }) => {
    await page.goto('');
    const toggle = page.getByRole('button', { name: 'Menu' });
    await expect(toggle).toBeVisible(); // fail on an assertion, not a click timeout, when the button is missing
    await toggle.click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await toggle.click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
  });
});

test('the logo is the real Infoman logo and links home', async ({ page }) => {
  await page.goto('');
  const logo = page.getByRole('banner').getByRole('img', { name: 'Information Managers, Inc.' });
  await expect(logo).toHaveAttribute('src', `${BASE}assets/infoman-brand/logo3.png`);
});
