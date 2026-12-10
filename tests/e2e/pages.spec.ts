import { test, expect } from '@playwright/test';
import { stubOutside, toMapEnd } from './stub';

const ORDER = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'];
// Hand-copied from their homepage on 2026-12-10, deliberately not imported from the JSON.
const ADDRESS_START = 'Suite 704 State Condominium 1';
const EXPECTED_CLIENTS = [
  'Pacific Union Insurance Company',
  'Mercury Group of Companies',
  'EasyCash Lending Company Inc.',
  'City of San Fernando Pampanga',
  'CafeFrance Group',
  'Manila Bulletin',
];

test.describe('Home', () => {
  test.beforeEach(async ({ page }) => { await page.goto(''); });

  test('hero says they distribute Progress and QAD software', async ({ page }) => {
    const hero = page.locator('[data-section="hero"]');
    await expect(hero).toContainText('Progress');
    await expect(hero).toContainText('QAD');
  });
  test('runs hero, products, services, clients, careers, then contact', async ({ page }) => {
    const order = await page.locator('main [data-section]').evaluateAll((els) => els.map((e) => e.getAttribute('data-section')));
    expect(order).toEqual(['hero', 'products', 'services', 'clients', 'careers', 'contact']);
  });
  test('shows all 8 product stations in order, each numbered with a name and summary', async ({ page }) => {
    const stations = page.locator('[data-section="products"] ol > li[data-product]');
    expect(await stations.evaluateAll((els) => els.map((e) => e.getAttribute('data-product')))).toEqual(ORDER);
    for (let i = 0; i < 8; i++) {
      const s = stations.nth(i);
      await expect(s.locator('.station__num')).toHaveText(String(i + 1).padStart(2, '0'));
      await expect(s.locator('h3')).not.toBeEmpty();
      await expect(s.locator('.station__summary')).not.toBeEmpty();
    }
  });
  test('the line is titled Solutions', async ({ page }) => {
    await expect(page.locator('h2#solutions')).toHaveText('Solutions');
  });
  test('station pictures are decorative', async ({ page }) => {
    await expect(page.locator('[data-product] img:not([alt=""])')).toHaveCount(0);
  });
  test('the line and train are hidden from assistive technology', async ({ page }) => {
    await expect(page.locator('.journey__line')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.train')).toHaveAttribute('aria-hidden', 'true');
  });
  test('lists the clients named on their site', async ({ page }) => {
    await expect(page.locator('[data-section="clients"] [data-client]')).toHaveText(EXPECTED_CLIENTS);
  });
  test('has the 4 services', async ({ page }) => {
    await expect(page.locator('[data-section="services"] h3')).toHaveCount(4);
  });
  test('hero buttons jump to the line and to Contact', async ({ page }) => {
    const hero = page.locator('[data-section="hero"]');
    await expect(hero.getByRole('link', { name: 'See our solutions' })).toHaveAttribute('href', '#solutions');
    await expect(hero.getByRole('link', { name: 'Contact sales' })).toHaveAttribute('href', '#contact');
  });
  test('every station shows its product logo, decorative and loaded', async ({ page }) => {
    // HRDESK's own product page shows the flexHR logo, so both stations use it.
    const LOGOS = ['sureway.png', 'slm.jpg', 'rptas.jpg', 'erp-supply-chain.png', 'flexhr.png', 'progress.png', 'data-direct.gif', 'flexhr.png'];
    const shows = async (selector: string, path: string) => {
      const img = page.locator(selector);
      await expect(img).toHaveAttribute('alt', '');
      await expect(img).toHaveAttribute('src', new RegExp(`${path}$`));
      await img.scrollIntoViewIfNeeded(); // station images are lazy
      await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
    };
    for (let i = 0; i < ORDER.length; i++) await shows(`[data-product="${ORDER[i]}"] img`, `/assets/product-logos/${LOGOS[i]}`);
    await shows('.train img', '/assets/concept-art/train.svg');
  });
});

const EXPECTED_GROUPS = ['Sales', 'ERP', 'Application Development', 'Trainee'];
const EXPECTED_JOB_COUNT = 9; // hand count from careers.php, 2026-12-10

test.describe('Careers', () => {
  test.beforeEach(async ({ page }) => { await page.goto(''); });
  test('groups the openings the way their careers page does', async ({ page }) => {
    await expect(page.locator('#careers h3[data-group]')).toHaveText(EXPECTED_GROUPS);
  });
  test('lists every opening', async ({ page }) => {
    await expect(page.locator('#careers [data-job]')).toHaveCount(EXPECTED_JOB_COUNT);
  });
  test('shows the apply address from their careers page', async ({ page }) => {
    await expect(page.locator('#careers a[href="mailto:admin@infomaninc.com"]')).toBeVisible();
  });
});

test.describe('Contact', () => {
  test.beforeEach(async ({ page }) => { await page.goto(''); });
  test('shows the address, both phone numbers and the sales email', async ({ page }) => {
    const main = page.locator('#contact');
    await expect(main).toContainText(ADDRESS_START);
    await expect(main.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(main.locator('a[href="mailto:sales@infomaninc.com"]').first()).toHaveCount(1);
  });
  test('links to the office in Google Maps', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Google Maps/ }))
      .toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
  });
  test('shows the office on a map with credits and its Street View', async ({ page, baseURL }) => {
    await stubOutside(page, baseURL!);
    await page.goto('');
    await toMapEnd(page);
    await expect(page.locator('#contact .map__office')).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('link', { name: 'OpenStreetMap', exact: true })).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright');
    const street = page.locator('#contact iframe');
    await expect(street).toHaveAttribute('src', /^https:\/\/www\.google\.com\/maps\/embed\?pb=.*JQOtvnn3jic7lEshlK9ChQ/);
    await expect(street).toHaveAttribute('title', /Street View/);
    await expect(page.getByRole('link', { name: 'Look around in Street View' })).toHaveAttribute('href', /pano=JQOtvnn3jic7lEshlK9ChQ/);
  });
  test('without 3D graphics the map is left out and Contact still reads normally', async ({ page, baseURL }) => {
    await stubOutside(page, baseURL!);
    await page.addInitScript(() => {
      const real = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return /webgl/.test(type) ? null : (real as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof real;
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact Us' }).click();
    await expect(page.locator('.map__canvas')).toBeHidden({ timeout: 15000 });
    await expect(page.locator('#contact address')).toBeInViewport({ timeout: 15000 });
    expect(errors).toEqual([]);
  });
  test('clicking the Street View picture opens Street View', async ({ page, baseURL }) => {
    await stubOutside(page, baseURL!);
    await page.goto('');
    await toMapEnd(page);
    await expect(page.locator('.map__peek a')).toHaveAttribute('href', /pano=JQOtvnn3jic7lEshlK9ChQ/);
    await expect.poll(() => page.locator('.map__street').evaluate((f) => {
      const r = f.getBoundingClientRect();
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('a')?.href ?? '';
    })).toContain('map_action=pano');
  });
  test('the mouse wheel over the map still scrolls the page', async ({ page, baseURL }) => {
    await stubOutside(page, baseURL!);
    await page.goto('');
    await toMapEnd(page);
    await expect(page.locator('#contact .map__office')).toBeVisible({ timeout: 15000 });
    const before = await page.evaluate(() => scrollY);
    await page.mouse.move(200, 300);
    await page.mouse.wheel(0, -400);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before);
  });
});

// The suite's other tests never see the slam-in animation finish, so check its end state.
test('every word of the hero headline is visible once the animation ends', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('');
  for (const word of await page.locator('.cover span').all()) await expect(word).toHaveCSS('visibility', 'visible');
});
