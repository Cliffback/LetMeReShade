import { expect, type Locator, type Page } from '@playwright/test';
import { type ScenarioName, scenarios } from '../fixtures/scenarios';
import type { Fixture } from '../fixtures/types';

/** Load the harness with the given backend scenario. */
export async function openScenario(
  page: Page,
  scenario: ScenarioName | Fixture,
) {
  const fixture = typeof scenario === 'string' ? scenarios[scenario] : scenario;
  await page.addInitScript((f) => {
    window.__FIXTURE__ = f;
  }, fixture);
  await page.goto('/');
  await expect(page.locator('#panel')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** A PanelSection by its title, e.g. "Steam Games". */
export function section(page: Page, title: string): Locator {
  return page.locator(`section[data-section="${title}"]`);
}

/** Open a DropdownItem by its current label and pick an option. */
export async function pick(scope: Locator, current: string, option: string) {
  await scope
    .getByRole('button', { name: current, exact: false })
    .first()
    .click();
  await scope.getByRole('option', { name: option, exact: true }).click();
}

export function modal(page: Page): Locator {
  return page.getByRole('dialog');
}
