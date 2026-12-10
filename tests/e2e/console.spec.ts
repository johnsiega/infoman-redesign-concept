import { test, expect } from '@playwright/test';
import { stubOutside, toMapEnd } from './stub';
import { routes } from './routes';

for (const route of routes) {
  test(`/${route} loads with no console errors or failed requests`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`); });
    await page.goto(route, { waitUntil: 'networkidle' });
    expect(problems).toEqual([]);
  });
}

// The map starts a background worker; a wrong worker address only shows up once Contact is reached.
test('reaching Contact logs no errors', async ({ page, baseURL }) => {
  await stubOutside(page, baseURL!);
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('');
  await toMapEnd(page);
  await expect(page.locator('#contact .map__office')).toHaveAttribute('points', /\d/, { timeout: 15000 });
  await page.waitForTimeout(2000);
  expect(errors).toEqual([]);
});
