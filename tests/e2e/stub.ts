import { test, type Page } from '@playwright/test';

// Headless Firefox on the CI runners has no 3D graphics, so there is no map to test there. Chromium and WebKit cover it.
export const needsMap = async (page: Page) =>
  test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'no WebGL, so no map');

// The map and Street View come from other hosts; tests answer for them so they run offline and the same every time.
export async function stubOutside(page: Page, baseURL: string) {
  const own = new URL(baseURL).host;
  await page.context().route((url) => url.protocol.startsWith('http') && url.host !== own, (route) =>
    route.request().url().includes('openfreemap')
      ? route.fulfill({ json: { version: 8, sources: {}, layers: [] } })
      : route.fulfill({ contentType: 'text/html', body: '' }));
}

// Scroll to where the map has finished zooming. On narrow screens the contact details follow the map instead of sitting beside it.
export const toMapEnd = async (page: Page) => {
  await needsMap(page);
  await page.evaluate(() => {
  const track = document.querySelector(innerWidth >= 896 ? '.map' : '.map__stage')!.getBoundingClientRect();
  const stuck = document.querySelector('.map__canvas')!.getBoundingClientRect().height + document.querySelector('.sign')!.getBoundingClientRect().height;
  window.scrollTo(0, track.bottom + window.scrollY - stuck);
  });
};
