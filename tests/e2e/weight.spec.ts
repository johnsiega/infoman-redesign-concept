import { test, expect } from '@playwright/test';
import { routes } from './routes';

for (const route of routes) {
  const budget = route === '' ? 500_000 : 800_000;
  test(`/${route} transfers at most ${budget} bytes`, async ({ page }) => {
    const sizes: Promise<number>[] = [];
    page.on('response', (r) => sizes.push(r.body().then((b) => b.length, () => 0)));
    await page.goto(route, { waitUntil: 'networkidle' });
    const bytes = (await Promise.all(sizes)).reduce((a, b) => a + b, 0);
    console.log(`weight /${route}: ${bytes} bytes, ${sizes.length} requests`); // recorded in VALIDATION.md
    expect(bytes).toBeLessThanOrEqual(budget);
  });
}
