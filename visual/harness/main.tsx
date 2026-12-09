import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ModalHost } from '../mocks/decky-ui';
import './steam.css';

// The plugin calls SteamClient after patching a game. Record the calls
// instead of touching a real client.
(window as unknown as { SteamClient: unknown }).SteamClient = {
  Apps: {
    SetAppLaunchOptions: async (appid: number, options: string) => {
      window.__CALLS__ ??= [];
      window.__CALLS__.push({
        name: 'SteamClient.Apps.SetAppLaunchOptions',
        args: [appid, options],
      });
    },
  },
};

// Import after the globals exist. definePlugin is mocked to return the
// plugin definition, so its content renders like Decky would render it.
// The types still come from the real @decky/api, hence the cast.
const plugin = (await import('../../src/index')).default as unknown as {
  titleView: ReactNode;
  content: ReactNode;
};

createRoot(document.getElementById('root') as HTMLElement).render(
  <>
    <div id="panel" className="qam-panel">
      <div className="qam-title">{plugin.titleView}</div>
      {plugin.content}
    </div>
    <ModalHost />
  </>,
);
