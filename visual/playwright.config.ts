import { defineConfig, devices } from '@playwright/test';

// Baselines are only valid when made in the Playwright container image
// (fonts and antialiasing differ between hosts). Use `pnpm test:visual`
// and `pnpm test:visual:update`, which wrap scripts/visual.sh.

const port = 4173;

export default defineConfig({
  testDir: './tests',
  outputDir: '../test-results',
  snapshotPathTemplate:
    '{testDir}/../__screenshots__/{testFilePath}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    [process.env.CI ? 'github' : 'list'],
    ['html', { outputFolder: '../playwright-report', open: 'never' }],
  ],
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: 0.002,
    },
  },
  use: {
    baseURL: `http://localhost:${port}`,
    // The Steam Deck screen.
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      // Steam's UI runs in CEF, which is Chromium.
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: {
    command: `pnpm exec vite --config visual/vite.config.ts --port ${port} --strictPort`,
    cwd: '..',
    port,
    reuseExistingServer: !process.env.CI,
  },
});
