import { defineConfig, devices } from '@playwright/test';
import { BASE } from './repo.config.mjs';

const local = `http://localhost:4321${BASE}`;
const live = process.env.LIVE_URL; // e.g. https://johnsiega.github.io/infoman-redesign-concept/

// These results don't depend on the engine, so they run in Chromium only.
const chromiumOnly = /(a11y|weight|links|hosts)\.spec\.ts$/;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 2, // WebKit on Windows crashes with 8
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0, // WebKit sometimes crashes; a test that fails three times is a real failure
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: live ?? local },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: chromiumOnly },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: chromiumOnly },
  ],
  // url points at the base path, because the root 404s on a project site and would never count as ready
  webServer: live ? undefined : { command: 'npm run preview', url: local, reuseExistingServer: !process.env.CI },
});
