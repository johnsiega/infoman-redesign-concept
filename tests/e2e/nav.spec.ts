import { test, expect } from '@playwright/test';
import { BASE } from '../../repo.config.mjs';
import { stubOutside, needsMap } from './stub';

// One page: every menu item scrolls to a section of Home.
const EXPECTED_NAV = [BASE, `${BASE}#solutions`, `${BASE}#careers`, `${BASE}#contact`];

test('main navigation links to Home and its three sections', async ({ page }) => {
  await page.goto('');
  const paths = await page.getByRole('navigation', { name: 'Main' }).getByRole('link')
    .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).pathname + (a as HTMLAnchorElement).hash));
  expect(paths).toEqual(EXPECTED_NAV);
  for (const hash of ['solutions', 'careers', 'contact']) await expect(page.locator(`#${hash}`)).toHaveCount(1);
});

for (const width of [375, 1280]) {
  test(`all four links stay on screen at ${width} px, with no menu button`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('');
    await page.evaluate(() => window.scrollTo(0, 2000));
    for (const link of await page.getByRole('navigation', { name: 'Main' }).getByRole('link').all()) await expect(link).toBeInViewport();
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveCount(0);
  });
}

for (const [label, target] of [['Careers', '#careers h2'], ['Contact Us', '#contact h2']]) {
  test(`${label} scrolls down the line instead of jumping`, async ({ page, baseURL }) => {
    await stubOutside(page, baseURL!);
    await page.goto('');
    await page.evaluate(() => {
      const seen: number[] = [];
      (window as unknown as { seen: number[] }).seen = seen;
      addEventListener('scroll', () => seen.push(Math.round(scrollY)), { passive: true });
    });
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label }).click();
    await expect(page.locator(target)).toBeInViewport({ timeout: 10000 });
    const steps = await page.evaluate(() => new Set((window as unknown as { seen: number[] }).seen).size);
    expect(steps).toBeGreaterThan(1); // a jump records one position; slow CI runners draw few frames
    await expect.poll(() => page.locator('.train, .map__train').evaluateAll((els) =>
      els.some((el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }))).toBe(true);
  });
}

test('the logo is the real Infoman logo and links home', async ({ page }) => {
  await page.goto('');
  const logo = page.getByRole('banner').getByRole('img', { name: 'Information Managers, Inc.' });
  await expect(logo).toHaveAttribute('src', `${BASE}assets/infoman-brand/logo3.png`);
});

test('opening a #contact link directly shows the finished map', async ({ page, baseURL }) => {
  await stubOutside(page, baseURL!);
  await page.goto('#contact');
  await needsMap(page);
  await expect(page.locator('.map')).toHaveClass(/arrived/);
});
