import { test, expect, type Page } from '@playwright/test';
import { stubOutside, toMapEnd } from './stub';

const foreignHosts = (page: Page, baseURL: string) => {
  const own = new URL(baseURL).host;
  const seen = new Set<string>();
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.protocol.startsWith('http') && u.host !== own) seen.add(u.host);
  });
  return seen;
};

test('loading the page requests nothing outside the site', async ({ page, baseURL }) => {
  const seen = foreignHosts(page, baseURL!);
  await page.goto('', { waitUntil: 'networkidle' });
  expect([...seen]).toEqual([]);
});

test('reaching Contact asks only OpenFreeMap and Google Street View', async ({ page, baseURL }) => {
  await stubOutside(page, baseURL!);
  const seen = foreignHosts(page, baseURL!);
  await page.goto('');
  await toMapEnd(page);
  await expect.poll(() => [...seen].sort()).toEqual(['tiles.openfreemap.org', 'www.google.com']);
});
