import { test, expect } from '@playwright/test';
import { routes } from './routes';

test.use({ viewport: { width: 375, height: 812 } });

for (const route of routes) {
  test(`/${route} has no sideways scroll at 375 px`, async ({ page }) => {
    await page.goto(route);
    const { sw, cw } = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    expect(sw).toBeLessThanOrEqual(cw);
  });

  test(`/${route} tap targets are at least 44 × 44 px`, async ({ page }) => {
    await page.goto(route);
    // The menu flips in on load; measuring mid-flip gives a squashed box.
    await page.evaluate(() => Promise.all(document.querySelector('.sign')!.getAnimations({ subtree: true }).map((a) => a.finished)));
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, button, input, select, textarea, summary')]
        .filter((el) => !el.closest('p')) // inline links in running text are exempt (WCAG 2.5.8)
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
        .map(({ el, r }) => `${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    expect(small).toEqual([]);
  });
}
