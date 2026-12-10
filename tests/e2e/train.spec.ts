import { test, expect, type Page } from '@playwright/test';

const VIEWPORTS = [{ width: 1280, height: 800 }, { width: 375, height: 812 }];

// Distance from the train's centre to a stop's dot.
const offDot = (page: Page, n: number) => page.evaluate((n) => {
  const c = (r: DOMRect) => [r.left + r.width / 2, r.top + r.height / 2];
  const [tx, ty] = c(document.querySelector('.train')!.getBoundingClientRect());
  const [dx, dy] = c(document.querySelectorAll('.journey .stop .dot')[n].getBoundingClientRect());
  return Math.round(Math.hypot(tx - dx, ty - dy));
}, n);

// Scroll so that stop n's top sits at a fraction of the screen height.
const toStop = (page: Page, n: number, at = 0.45) => page.evaluate(([n, at]) => {
  const el = document.querySelectorAll('.journey .stop')[n];
  window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - innerHeight * at);
}, [n, at]);

const trainOnScreen = (page: Page) => page.locator('.train').evaluate((el) => {
  const r = el.getBoundingClientRect();
  return r.top >= 0 && r.bottom <= innerHeight;
});

const card = (page: Page, n: number) => page.locator('.journey .stop .card').nth(n);

for (const viewport of VIEWPORTS) {
  test.describe(`journey at ${viewport.width} px`, () => {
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

    test('waits hidden behind the word Solutions, then comes out as you scroll', async ({ page }) => {
      const box = () => page.evaluate(() => {
        const t = document.querySelector('.train')!.getBoundingClientRect(), w = document.querySelector('#solutions')!.getBoundingClientRect();
        return { trainTop: t.top - w.top, trainBottom: t.bottom - w.bottom, below: t.top + t.height / 2 - w.bottom };
      });
      await expect.poll(async () => (await box()).trainBottom).toBeLessThanOrEqual(0);
      expect((await box()).trainTop).toBeGreaterThanOrEqual(0);
      await page.evaluate(() => window.scrollTo(0, document.querySelector('#solutions')!.getBoundingClientRect().top + window.scrollY - innerHeight * 0.1));
      await expect.poll(async () => (await box()).below).toBeGreaterThan(0);
    });

    test('parks on a station and stays while the page scrolls a little', async ({ page }) => {
      await toStop(page, 2);
      await expect.poll(() => offDot(page, 2)).toBeLessThanOrEqual(3);
      await page.evaluate(() => window.scrollBy(0, 60));
      await expect.poll(() => offDot(page, 2)).toBeLessThanOrEqual(3);
      await expect(page.locator('.journey .here')).toHaveCount(1);
    });

    test('zig-zags from side to side', async ({ page }) => {
      const xs = await page.locator('.journey .stop .dot').evaluateAll((d) => d.map((e) => e.getBoundingClientRect().left));
      expect(Math.abs(xs[0] - xs[1])).toBeGreaterThan(20);
      expect(Math.abs(xs[0] - xs[2])).toBeLessThanOrEqual(1);
    });

    test('stays on screen at every station, even below tall ones', async ({ page }) => {
      const count = await page.locator('.journey .stop').count();
      expect(count).toBe(11);
      for (let n = 0; n < count; n++) {
        for (const at of [0.5, -0.1]) {
          await toStop(page, n, at);
          await expect.poll(() => trainOnScreen(page), { message: `stop ${n} at ${at}` }).toBe(true);
        }
      }
    });

    test('shows a station only once the train reaches it, and keeps it', async ({ page }) => {
      await expect(card(page, 2)).toHaveCSS('opacity', '0');
      await toStop(page, 2);
      await expect(card(page, 2)).toHaveCSS('opacity', '1');
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(card(page, 2)).toHaveCSS('opacity', '1');
      await expect(card(page, 10)).toHaveCSS('opacity', '0');
    });

    test('ends on the map with the contact details beside it', async ({ page }) => {
      await page.evaluate(() => {
        const m = document.querySelector('.map')!;
        window.scrollTo(0, m.getBoundingClientRect().top + window.scrollY + m.clientHeight - innerHeight);
      });
      await expect(page.locator('.map')).toHaveClass(/arrived/);
      await expect(page.locator('#contact h2')).toBeInViewport();
      await expect(page.locator('.map__train')).toBeInViewport();
    });
  });
}

// John's choice (spec §9): the animation also runs for visitors who ask for reduced motion.
test('animates under reduced motion too', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await toStop(page, 7);
  await expect(card(page, 7)).not.toHaveCSS('transition-duration', '0s');
});

// A transition on the hidden state would visibly fade every block out as the page loads.
test('hides unreached stations at once, without a fade-out', async ({ page }) => {
  await page.goto('');
  await expect(card(page, 7)).toHaveCSS('transition-duration', '0s');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('shows every section and no train', async ({ page }) => {
    await page.goto('');
    await expect(page.locator('.station__details li')).toHaveCount(28);
    for (const c of await page.locator('.journey .stop .card').all()) await expect(c).toHaveCSS('opacity', '1');
    await expect(page.locator('.train')).toBeHidden();
    await expect(page.locator('#contact address')).toBeVisible();
  });
});
