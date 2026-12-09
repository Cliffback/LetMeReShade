import {
  type Browser,
  chromium,
  expect,
  type Page,
  test,
} from '@playwright/test';

// Screenshots taken here are attached to the report for a human to look at,
// not compared to baselines: the data depends on the machine's libraries.

const cdpUrl = process.env.STEAM_CDP_URL ?? 'http://localhost:8080';
const sectionTitles = [
  'ReShade Management',
  'Steam Games',
  'Non-Steam Games',
  'Heroic Games',
];

let browser: Browser | undefined;

test.beforeAll(async () => {
  try {
    browser = await chromium.connectOverCDP(cdpUrl, { timeout: 5_000 });
  } catch {
    browser = undefined;
  }
});

test.afterAll(async () => {
  // Closing a CDP-connected browser only disconnects; Steam keeps running.
  await browser?.close();
});

function pages(): Page[] {
  return browser?.contexts().flatMap((c) => c.pages()) ?? [];
}

async function findPage(title: RegExp): Promise<Page | undefined> {
  for (const page of pages()) {
    if (title.test(await page.title().catch(() => ''))) return page;
  }
  return undefined;
}

// Playwright requires an object pattern for the fixtures argument.
// biome-ignore lint/correctness/noEmptyPattern: no fixtures needed
test('plugin renders in the Quick Access Menu', async ({}, testInfo) => {
  test.skip(!browser, `No Steam CEF debugger at ${cdpUrl}`);

  const shared = await findPage(/^SharedJSContext$/);
  test.skip(!shared, 'SharedJSContext not found; is Steam running?');
  if (!shared) return;

  const decky = await shared.evaluate(() => {
    const w = window as unknown as Record<string, unknown>;
    return { dfl: !!w.DFL, loader: !!w.DeckyPluginLoader };
  });
  test.skip(
    !decky.dfl || !decky.loader,
    'Decky is not loaded. It only injects into the gamepad UI (steam -gamepadui).',
  );

  // Open the QAM on the Decky tab, then the plugin.
  await shared.evaluate(() => {
    // biome-ignore lint/suspicious/noExplicitAny: Decky globals are untyped here
    const w = window as any;
    w.DFL.Navigation.OpenQuickAccessMenu(w.DFL.QuickAccessTab.Decky);
  });

  let qam: Page | undefined;
  await expect
    .poll(
      async () => {
        qam = await findPage(/QuickAccess/);
        return !!qam;
      },
      { message: 'Quick Access Menu target', timeout: 10_000 },
    )
    .toBe(true);
  if (!qam) return;

  const section = (title: string) =>
    (qam as Page).getByText(title, { exact: true });

  if (!(await section('ReShade Management').isVisible())) {
    // Not on the plugin yet: pick it from Decky's plugin list.
    const opened = await shared.evaluate(() => {
      // biome-ignore lint/suspicious/noExplicitAny: Decky globals are untyped here
      const loader = (window as any).DeckyPluginLoader;
      const setActive = loader?.deckyState?.setActivePlugin;
      if (typeof setActive !== 'function') return false;
      setActive.call(loader.deckyState, 'LetMeReShade Plugin');
      return true;
    });
    if (!opened) {
      await qam
        .getByText(/LetMeReShade/)
        .first()
        .click();
    }
  }

  for (const title of sectionTitles) {
    await expect(section(title), `${title} section`).toBeVisible({
      timeout: 15_000,
    });
  }

  await testInfo.attach('quick-access-menu.png', {
    body: await qam.screenshot(),
    contentType: 'image/png',
  });
});
