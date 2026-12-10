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
    // Reduced motion: positions are final at once. Gliding has its own test below.
    test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(''); });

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

    test('rides on screen through the middle, with green behind and grey ahead', async ({ page }) => {
      const m = await ride(page, 'middle');
      expect(m.trainCentre).toBeGreaterThan(0);
      expect(m.trainCentre).toBeLessThan(m.mid * 2);
      expect(m.green).toBeGreaterThan(100);
    });

    test('never leaves the screen on the way down the line', async ({ page }) => {
      const lost = await page.evaluate(async () => {
        const track = document.querySelector<HTMLElement>('.track')!;
        const train = document.querySelector<HTMLElement>('.train')!;
        const off: string[] = [];
        for (let y = track.getBoundingClientRect().top + scrollY - innerHeight / 2; ; y += 40) {
          scrollTo(0, y);
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const r = train.getBoundingClientRect();
          if (r.top < 0 || r.bottom > innerHeight) off.push(`${Math.round(scrollY)}: ${Math.round(r.top)}`);
          if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) return off;
        }
      });
      expect(lost).toEqual([]);
    });

    test('stops at a station and stays there while the page keeps scrolling a little', async ({ page }) => {
      const third = page.locator('.station').nth(2);
      // Gap between the third station's dot and the train's nose.
      const gap = () => third.evaluate((li) => {
        const dot = li.getBoundingClientRect().top + parseFloat(getComputedStyle(li, '::before').top);
        return Math.round(dot - document.querySelector('.train')!.getBoundingClientRect().bottom);
      });
      await third.evaluate((li) => window.scrollTo(0, li.getBoundingClientRect().top + window.scrollY - innerHeight * 0.55));
      await expect(third).toHaveClass(/is-arrived/);
      await expect.poll(gap).toBe(6);
      await page.evaluate(() => window.scrollBy(0, 60));
      await expect(third).toHaveClass(/is-arrived/);
      await expect.poll(gap).toBe(6);
      await expect(page.locator('.is-arrived')).toHaveCount(1);
    });

    test('parks on screen at the terminus, never past the end of the line', async ({ page }) => {
      const m = await ride(page, 'end');
      expect(m.trainBottom).toBeLessThanOrEqual(m.trackBottom + 1);
      expect(m.trainBottom).toBeGreaterThan(0);
    });
  });
}

test.describe('station arrival', () => {
  const detail = (n: number) => `.station:nth-child(${n}) .station__details li`;

  test('glides to the next stop and reveals details on arrival', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('.train')).toHaveCSS('transition-duration', '0.6s');
    await expect(page.locator(detail(3)).first()).toHaveCSS('opacity', '0');
    await page.locator('.station').nth(2).evaluate((li) => window.scrollTo(0, li.getBoundingClientRect().top + window.scrollY - innerHeight * 0.55));
    for (const li of await page.locator(detail(3)).all()) await expect(li).toHaveCSS('opacity', '1');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator(detail(3)).first()).toHaveCSS('opacity', '1'); // stays once shown
    await expect(page.locator(detail(8)).first()).toHaveCSS('opacity', '0');
  });

  test('shows every detail and does not glide under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('');
    await expect(page.locator('.train')).toHaveCSS('transition-duration', '0s');
    await expect(page.locator(detail(8)).first()).toHaveCSS('opacity', '1');
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows every detail and keeps the train', async ({ page }) => {
      await page.goto('');
      await expect(page.locator('.station__details li')).toHaveCount(28);
      for (const li of await page.locator('.station__details li').all()) await expect(li).toHaveCSS('opacity', '1');
      await expect(page.locator('.train')).toHaveCSS('position', 'sticky');
    });
  });
});
