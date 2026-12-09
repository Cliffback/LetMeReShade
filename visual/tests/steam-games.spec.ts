import { expect, test } from '@playwright/test';
import { modal, openScenario, pick, section } from './helpers';

const title = 'Steam Games';

test('game picker open', async ({ page }) => {
  await openScenario(page, 'installed');
  const s = section(page, title);
  await s.getByRole('button', { name: 'Select a game...' }).click();
  await expect(s.getByRole('listbox')).toBeVisible();
  await expect(s).toHaveScreenshot('picker-open.png');
});

test('selected game with executable detection results', async ({ page }) => {
  await openScenario(page, 'installed');
  const s = section(page, title);
  await pick(s, 'Select a game...', 'Cyberpunk 2077');
  await expect(s.getByText('Executable Detection Results')).toBeVisible();
  await pick(s, 'Select API/DLL override...', 'DXGI (DirectX 10/11/12)');
  await expect(s).toHaveScreenshot('game-selected.png');
});

test('patch confirmation dialog', async ({ page }) => {
  await openScenario(page, 'installed');
  const s = section(page, title);
  await pick(s, 'Select a game...', 'Cyberpunk 2077');
  await expect(s.getByText('Executable Detection Results')).toBeVisible();
  await pick(s, 'Select API/DLL override...', 'DXGI (DirectX 10/11/12)');
  await s.getByRole('button', { name: 'Install ReShade' }).click();
  await expect(modal(page)).toHaveScreenshot('patch-confirm-modal.png');
});

test('Linux build detected', async ({ page }) => {
  await openScenario(page, 'linuxGame');
  const s = section(page, title);
  await pick(s, 'Select a game...', 'Cyberpunk 2077');
  await expect(s.getByText('Linux Game Detected')).toBeVisible();
  await expect(s).toHaveScreenshot('linux-game.png');
});

test('very long game and executable names', async ({ page }) => {
  await openScenario(page, 'longNames');
  const s = section(page, title);
  await pick(
    s,
    'Select a game...',
    'The Legend of Heroes: Trails through Daybreak II – Deluxe Digital Edition with Season Pass',
  );
  await expect(s.getByText('Executable Detection Results')).toBeVisible();
  await expect(s).toHaveScreenshot('long-names.png');
});

test('empty library', async ({ page }) => {
  await openScenario(page, 'emptyLibraries');
  const s = section(page, title);
  await expect(
    s.getByRole('button', { name: 'Select a game...' }),
  ).toBeVisible();
  await expect(s).toHaveScreenshot('empty.png');
});

test('Linux build warning before patching', async ({ page }) => {
  await openScenario(page, 'linuxGame');
  const s = section(page, title);
  await pick(s, 'Select a game...', 'Cyberpunk 2077');
  await expect(s.getByText('Linux Game Detected')).toBeVisible();
  await pick(s, 'Select API/DLL override...', 'DXGI (DirectX 10/11/12)');
  await s.getByRole('button', { name: 'Install ReShade' }).click();
  await expect(modal(page).getByText('To fix this:')).toBeVisible();
  await expect(modal(page)).toHaveScreenshot('linux-game-modal.png');
});
