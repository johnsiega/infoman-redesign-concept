import { test, expect } from '@playwright/test';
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
