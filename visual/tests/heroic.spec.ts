import { expect, test } from '@playwright/test';
import { openScenario, pick, section } from './helpers';

const title = 'Heroic Games';

test('selected game with detection results', async ({ page }) => {
  await openScenario(page, 'installed');
  const s = section(page, title);
  await pick(s, 'Select a Heroic game...', 'Hades');
  await expect(s.getByText('Executable Detection Results')).toBeVisible();
  await pick(s, 'Select DLL override...', 'Automatic (Detect API)');
  await expect(s).toHaveScreenshot('game-selected.png');
});

test('no games found', async ({ page }) => {
  await openScenario(page, 'emptyLibraries');
  const s = section(page, title);
  await expect(s.getByText('No Heroic games found')).toBeVisible();
  await expect(s).toHaveScreenshot('empty.png');
});

test('backend throws while listing games', async ({ page }) => {
  await openScenario(page, 'backendErrors');
  const s = section(page, title);
  // Known gap: the error goes into `result`, which only renders when games
  // exist, so the user sees "No Heroic games found" instead of the error.
  await expect(s.getByText('No Heroic games found')).toBeVisible();
  await expect(s).toHaveScreenshot('error.png');
});
