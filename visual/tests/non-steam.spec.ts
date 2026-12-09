import { expect, test } from '@playwright/test';
import { openScenario, pick, section } from './helpers';

const title = 'Non-Steam Games';

test('selected game with detection results', async ({ page }) => {
  await openScenario(page, 'installed');
  const s = section(page, title);
  await pick(s, 'Select a non-Steam game...', 'Celeste');
  await expect(s.getByText('Executable Detection Results')).toBeVisible();
  await expect(s).toHaveScreenshot('game-selected.png');
});

test('no shortcuts found', async ({ page }) => {
  await openScenario(page, 'emptyLibraries');
  const s = section(page, title);
  await expect(s.getByText('No non-Steam game shortcuts found')).toBeVisible();
  await expect(s).toHaveScreenshot('empty.png');
});

test('backend error while listing games', async ({ page }) => {
  await openScenario(page, 'backendErrors');
  const s = section(page, title);
  // Known gap: the error goes into `result`, which only renders when games
  // exist, so the user sees the "no shortcuts" message instead of the error.
  await expect(s.getByText('No non-Steam game shortcuts found')).toBeVisible();
  await expect(s).toHaveScreenshot('error.png');
});
