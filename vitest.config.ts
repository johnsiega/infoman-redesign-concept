// Keeps Vitest away from the Playwright specs in tests/e2e.
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/unit/**/*.test.ts'] } });
