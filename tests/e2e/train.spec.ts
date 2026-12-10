import { test, expect, type Page } from '@playwright/test';

type Where = 'start' | 'middle' | 'end';

// Scroll Home to a point on the line, then measure the train and the green trail behind it.
// The trail is a ::before pseudo-element, so green length is read from its zero-height .trail marker.
const ride = (page: Page, where: Where) =>
  page.evaluate(async (where) => {
    const track = document.querySelector<HTMLElement>('.track')!;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const y =
      where === 'start' ? Math.max(0, top - innerHeight * 0.8)
      : where === 'middle' ? top + track.offsetHeight / 2 - innerHeight / 2
      : document.documentElement.scrollHeight;
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const t = track.getBoundingClientRect();
    const trail = document.querySelector('.trail')!.getBoundingClientRect();
    const train = document.querySelector('.train')!.getBoundingClientRect();
    return {
      mid: innerHeight / 2,
      trainCentre: train.top + train.height / 2,
      trainBottom: train.bottom,
      trackBottom: t.bottom,
      green: Math.max(0, trail.top - t.top),
    };
  }, where);

for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
  test.describe(`train at ${viewport.width} px`, () => {
    test.use({ viewport });
    test.beforeEach(async ({ page }) => { await page.goto(''); });

    test('is a red train lying along the line', async ({ page }) => {
      const m = await page.locator('.train img').evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        const c = document.createElement('canvas');
        c.width = 36; c.height = 104;
        const x = c.getContext('2d')!;
        x.drawImage(img, 0, 0, 36, 104);
        const d = x.getImageData(0, 0, 36, 104).data;
        let red = 0, painted = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          painted++;
          if (d[i] > 150 && d[i + 1] < 90 && d[i + 2] < 100) red++;
        }
        const r = img.getBoundingClientRect();
        return { redShare: red / painted, tallness: r.height / r.width };
      });
      expect(m.redShare).toBeGreaterThan(0.4);
      expect(m.tallness).toBeGreaterThan(2);
    });

    test('waits at the start of the line with no green behind it', async ({ page }) => {
      const m = await ride(page, 'start');
      expect(m.green).toBeLessThanOrEqual(1);
    });

    test('rides at mid-screen through the middle, with green behind and grey ahead', async ({ page }) => {
      const m = await ride(page, 'middle');
      expect(Math.abs(m.trainCentre - m.mid)).toBeLessThanOrEqual(40);
      expect(m.green).toBeGreaterThan(100);
    });

    test('parks on screen at the terminus, never past the end of the line', async ({ page }) => {
      const m = await ride(page, 'end');
      expect(m.trainBottom).toBeLessThanOrEqual(m.trackBottom + 1);
      expect(m.trainBottom).toBeGreaterThan(0);
    });
  });
}
