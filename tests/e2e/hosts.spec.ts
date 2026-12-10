import { test, expect } from '@playwright/test';
import { routes } from './routes';

for (const route of routes) {
  test(`/${route} requests nothing outside the site's own host`, async ({ page, baseURL }) => {
    const own = new URL(baseURL!).host;
    const foreign: string[] = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.protocol.startsWith('http') && u.host !== own) foreign.push(r.url());
    });
    await page.goto(route, { waitUntil: 'networkidle' });
    expect(foreign).toEqual([]);
  });
}
