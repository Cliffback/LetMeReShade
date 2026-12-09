import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Playwright specs under visual/ are run by Playwright, not Vitest.
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
});
