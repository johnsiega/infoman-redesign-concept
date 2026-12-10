import { test, expect } from '@playwright/test';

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
  test('the journey runs products, services, clients, then the contact terminus', async ({ page }) => {
    const order = await page.locator('.journey [data-section]').evaluateAll((els) => els.map((e) => e.getAttribute('data-section')));
    expect(order).toEqual(['products', 'services', 'clients', 'contact']);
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
  test('station pictures are decorative', async ({ page }) => {
    await expect(page.locator('[data-product] img:not([alt=""])')).toHaveCount(0);
  });
  test('the train track is hidden from assistive technology', async ({ page }) => {
    await expect(page.locator('.track')).toHaveAttribute('aria-hidden', 'true');
  });
  test('lists the clients named on their site', async ({ page }) => {
    await expect(page.locator('[data-section="clients"] [data-client]')).toHaveText(EXPECTED_CLIENTS);
  });
  test('has the 4 services and a contact terminus with phones and email', async ({ page }) => {
    await expect(page.locator('[data-section="services"] h3')).toHaveCount(4);
    const terminus = page.locator('[data-section="contact"]');
    await expect(terminus.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(terminus.locator('a[href="mailto:sales@infomaninc.com"]')).toBeVisible();
  });
  test('the terminus button goes to the Contact page', async ({ page }) => {
    await expect(page.locator('[data-section="contact"]').getByRole('link', { name: 'Contact sales' })).toHaveAttribute('href', /\/contact\/$/);
  });
  test('hero buttons jump to the line and the terminus', async ({ page }) => {
    await expect(page.locator('#offer')).toHaveCount(1);
    await expect(page.locator('#contact-us')).toHaveCount(1);
  });
  test('every station shows its pictogram, decorative and loaded from concept-art', async ({ page }) => {
    // Hand-drawn SVG can be served with a 200 and still fail to render, so check it decodes too.
    const shows = async (selector: string, file: string) => {
      const img = page.locator(selector);
      await expect(img).toHaveAttribute('alt', '');
      await expect(img).toHaveAttribute('src', new RegExp(`/assets/concept-art/${file}\\.svg$`));
      await img.scrollIntoViewIfNeeded(); // station images are lazy
      await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
    };
    for (const slug of ORDER) await shows(`[data-product="${slug}"] img`, slug);
    await shows('.train img', 'train');
  });
});

test.describe('Solutions', () => {
  test.beforeEach(async ({ page }) => { await page.goto('solutions/'); });
  test('has one h1 naming the page', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Solutions/);
  });
  test('lists all 8 product lines in order', async ({ page }) => {
    const slugs = await page.locator('[data-product]').evaluateAll((els) => els.map((e) => e.getAttribute('data-product')));
    expect(slugs).toEqual(ORDER);
  });
  test('product cards are not links until product pages exist', async ({ page }) => {
    await expect(page.locator('[data-product]')).toHaveCount(8);
    await expect(page.locator('[data-product] a')).toHaveCount(0);
  });
  test('shows the line without a train', async ({ page }) => {
    await expect(page.locator('.track')).toHaveCount(1);
    await expect(page.locator('.train')).toHaveCount(0);
  });
});

const EXPECTED_GROUPS = ['Sales', 'ERP', 'Application Development', 'Trainee'];
const EXPECTED_JOB_COUNT = 9; // hand count from careers.php, 2026-12-10

test.describe('Careers', () => {
  test.beforeEach(async ({ page }) => { await page.goto('careers/'); });
  test('groups the openings the way their careers page does', async ({ page }) => {
    await expect(page.locator('main h2[data-group]')).toHaveText(EXPECTED_GROUPS);
  });
  test('lists every opening', async ({ page }) => {
    await expect(page.locator('[data-job]')).toHaveCount(EXPECTED_JOB_COUNT);
  });
  test('shows the apply address from their careers page', async ({ page }) => {
    await expect(page.locator('main a[href="mailto:admin@infomaninc.com"]')).toBeVisible();
  });
});

test.describe('Contact', () => {
  test.beforeEach(async ({ page }) => { await page.goto('contact/'); });
  test('shows the address, both phone numbers and the sales email', async ({ page }) => {
    const main = page.getByRole('main');
    await expect(main).toContainText(ADDRESS_START);
    await expect(main.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(main.locator('a[href="mailto:sales@infomaninc.com"]').first()).toBeVisible(); // the page head and the Sales card both link it
  });
  test('links to the office in Google Maps instead of embedding a map', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Google Maps/ }))
      .toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
    await expect(page.locator('iframe')).toHaveCount(0);
  });
});
