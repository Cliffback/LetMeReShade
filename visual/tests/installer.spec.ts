import { expect, test } from '@playwright/test';
import { modal, openScenario, section } from './helpers';

const title = 'ReShade Management';

test('whole panel while the backend is still loading', async ({ page }) => {
  await openScenario(page, 'loading');
  await expect(page.getByText('Loading Steam games...')).toBeVisible();
  await expect(page.locator('#panel')).toHaveScreenshot('panel-loading.png');
});

test('whole panel with ReShade not installed', async ({ page }) => {
  await openScenario(page, 'notInstalled');
  await expect(page.getByText('ReShade Not Installed')).toBeVisible();
  await expect(page.locator('#panel')).toHaveScreenshot(
    'panel-not-installed.png',
  );
});

test('installed with saved shader preferences', async ({ page }) => {
  await openScenario(page, 'installed');
  const s = section(page, title);
  await expect(s.getByText('ReShade Is Installed')).toBeVisible();
  await expect(s.getByText('Shader preferences saved')).toBeVisible();
  await expect(s).toHaveScreenshot('installed.png');
});

test('installed with addon and AutoHDR on an OLED', async ({ page }) => {
  await openScenario(page, 'installedWithAddon');
  const s = section(page, title);
  await expect(s.getByText('Steam Deck OLED detected')).toBeVisible();
  await expect(s).toHaveScreenshot('installed-addon-oled.png');
});

test('enabling addon support asks for confirmation', async ({ page }) => {
  await openScenario(page, 'installedLcd');
  const s = section(page, title);
  await s.getByRole('switch', { name: 'Enable Addon Support' }).click();
  await expect(modal(page)).toHaveScreenshot('addon-confirm-modal.png');

  await modal(page).getByRole('button', { name: 'Enable Anyway' }).click();
  await expect(s.getByText('Configuration changed')).toBeVisible();
  await expect(s.getByText('Steam Deck LCD detected')).toBeVisible();
  await expect(s).toHaveScreenshot('addon-enabled-lcd-config-changed.png');
});

test('AutoHDR warning on an LCD model', async ({ page }) => {
  await openScenario(page, 'installedLcd');
  const s = section(page, title);
  await s.getByRole('switch', { name: 'Enable Addon Support' }).click();
  await modal(page).getByRole('button', { name: 'Enable Anyway' }).click();
  await s.getByRole('switch', { name: 'Include AutoHDR Components' }).click();
  await expect(modal(page).getByText('LCD Model Warning')).toBeVisible();
  await expect(modal(page)).toHaveScreenshot('autohdr-lcd-warning-modal.png');
});
