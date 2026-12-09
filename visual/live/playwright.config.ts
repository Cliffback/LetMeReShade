import { defineConfig } from '@playwright/test';

// Live smoke test against a real Steam client. Not run in CI.
// Needs Steam in gamepad UI with Decky and the plugin loaded, and CEF remote
// debugging on STEAM_CDP_URL (default http://localhost:8080). Run
// `pnpm dev-test` first, or forward the port from a Deck with
// `ssh -N -L 8080:localhost:8080 deck@steamdeck`.

export default defineConfig({
  testDir: '.',
  outputDir: '../../test-results/live',
  reporter: [
    ['list'],
    ['html', { outputFolder: '../../playwright-report/live', open: 'never' }],
  ],
  // One Steam client and one QAM, so run tests one at a time.
  workers: 1,
  fullyParallel: false,
  timeout: 60_000,
});
