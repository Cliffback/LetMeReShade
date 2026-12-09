import { expect, test } from '@playwright/test';
import { modal, openScenario, section } from './helpers';

const title = 'ReShade Management';

test('install flow opens package selection with everything selected', async ({
  page,
}) => {
  await openScenario(page, 'notInstalled');
  await section(page, title)
    .getByRole('button', { name: 'Install ReShade 6.8.0' })
    .click();
  await expect(modal(page).getByText('Installation Summary:')).toBeVisible();
  await expect(modal(page)).toHaveScreenshot('install-mode.png');
});

test('manage mode with nothing selected disables saving', async ({ page }) => {
  await openScenario(page, 'notInstalled');
  await section(page, title)
    .getByRole('button', { name: 'Select Packages to Install' })
    .click();
  const m = modal(page);
  await expect(m.getByText('Preferences Summary:')).toBeVisible();
  // The first switch is "Select All".
  await m.getByRole('switch').first().click();
  await expect(
    m.getByRole('button', { name: 'Save Preferences' }),
  ).toBeDisabled();
  await expect(m).toHaveScreenshot('manage-mode-none-selected.png');
});

test('shader list fails to load', async ({ page }) => {
  await openScenario(page, 'shadersFailToLoad');
  await section(page, title)
    .getByRole('button', { name: 'Select Packages to Install' })
    .click();
  await expect(
    modal(page).getByText('Shader packages directory is missing'),
  ).toBeVisible();
  await expect(modal(page)).toHaveScreenshot('load-error.png');
});
