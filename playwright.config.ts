import { defineConfig, devices } from '@playwright/test';
import { BASE } from './repo.config.mjs';

const local = `http://localhost:4321${BASE}`;
const live = process.env.LIVE_URL; // e.g. https://johnsiega.github.io/infoman-redesign-concept/

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Desktop Chrome'], baseURL: live ?? local },
  // url points at the base path, because the root 404s on a project site and would never count as ready
  webServer: live ? undefined : { command: 'npm run preview', url: local, reuseExistingServer: !process.env.CI },
});
