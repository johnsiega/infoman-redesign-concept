import { test, expect } from '@playwright/test';
import { routes } from './routes';

for (const route of routes) {
  test(`/${route}: every internal link and asset returns 200`, async ({ page, request, baseURL }) => {
    await page.goto(route);
    const own = new URL(baseURL!).origin;
    const refs = await page.evaluate(() =>
      [...document.querySelectorAll('[href], [src]')].map((e) => new URL(e.getAttribute('href') ?? e.getAttribute('src')!, location.href).href),
    );
    const internal = [...new Set(refs.filter((u) => u.startsWith(own)).map((u) => u.split('#')[0]))];
    const broken: string[] = [];
    for (const u of internal) {
      const s = (await request.get(u)).status();
      if (s !== 200) broken.push(`${s} ${u}`);
    }
    expect(broken).toEqual([]);
  });
}
