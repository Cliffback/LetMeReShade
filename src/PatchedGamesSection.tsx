import { callable } from '@decky/api';
import {
  ButtonItem,
  ConfirmModal,
  PanelSection,
  PanelSectionRow,
  showModal,
} from '@decky/ui';
import { useEffect, useState } from 'react';
import {
  formatRelativeDate,
  type PatchedGameEntry,
  patchedWarning,
  usePatchedGames,
} from './patchedGames';

interface BasicResponse {
  status: string;
  message?: string;
  output?: string;
  config_file?: string;
  config_key?: string;
}

const manageGameReShade = callable<
  [string, string, string, string, string],
  BasicResponse
>('manage_game_reshade');
const uninstallReshadeForNonSteamGame = callable<
  [string, string],
  BasicResponse
>('uninstall_reshade_for_non_steam_game');
const uninstallReshadeForHeroicGame = callable<[string], BasicResponse>(
  'uninstall_reshade_for_heroic_game',
);
const findHeroicGameConfig = callable<[string, string], BasicResponse>(
  'find_heroic_game_config',
);
const updateHeroicConfig = callable<[string, string, string], BasicResponse>(
  'update_heroic_config',
);
const checkReShadePath = callable<[], { exists: boolean }>(
  'check_reshade_path',
);

const KIND_LABELS: Record<PatchedGameEntry['kind'], string> = {
  steam: 'Steam',
  nonsteam: 'Non-Steam',
  heroic: 'Heroic',
};

const PatchedGamesSection = () => {
  const { entries, scanned_at, loading, error, refresh } = usePatchedGames();
  const [coreExists, setCoreExists] = useState<boolean | null>(null);
  const [result, setResult] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    checkReShadePath()
      .then((response) => {
        if (!cancelled) setCoreExists(response.exists);
      })
      .catch(() => {
        // The banner is advisory; a failed check just hides it.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const count = Object.keys(entries).length;
  const rows = Object.entries(entries).sort(([, a], [, b]) => {
    const byName = a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    return byName !== 0 ? byName : a.kind.localeCompare(b.kind);
  });

  const handleUninstall = (entry: PatchedGameEntry) => {
    showModal(
      <ConfirmModal
        strTitle="Confirm Uninstall"
        strDescription={`Are you sure you want to remove ReShade from ${entry.name}?`}
        strOKButtonText="Uninstall"
        strCancelButtonText="Cancel"
        onOK={async () => {
          try {
            let response: BasicResponse;
            if (entry.kind === 'steam') {
              response = await manageGameReShade(
                entry.appid,
                'uninstall',
                entry.dll || 'dxgi',
                '',
                entry.exe || '',
              );
              if (response.status === 'success') {
                await SteamClient.Apps.SetAppLaunchOptions(
                  parseInt(entry.appid, 10),
                  '',
                );
              }
            } else if (entry.kind === 'nonsteam') {
              response = await uninstallReshadeForNonSteamGame(
                entry.game_path,
                entry.appid,
              );
            } else {
              response = await uninstallReshadeForHeroicGame(entry.game_path);
              if (response.status === 'success') {
                const config = await findHeroicGameConfig(
                  entry.game_path,
                  entry.name,
                );
                if (
                  config.status === 'success' &&
                  config.config_file &&
                  config.config_key
                ) {
                  await updateHeroicConfig(
                    config.config_file,
                    config.config_key,
                    'remove',
                  );
                }
              }
            }

            if (response.status === 'success') {
              setResult(`✅ ReShade removed from ${entry.name}`);
              await refresh();
            } else {
              setResult(
                `❌ Failed to remove ReShade: ${response.message || 'Unknown error'}`,
              );
            }
          } catch (e) {
            setResult(`❌ ${e instanceof Error ? e.message : String(e)}`);
          }
        }}
      />,
    );
  };

  const title = count > 0 ? `Patched Games (${count})` : 'Patched Games';

  return (
    <PanelSection title={title}>
      {coreExists === false && count > 0 && (
        <PanelSectionRow>
          <div
            style={{
              padding: '8px',
              marginBottom: '8px',
              backgroundColor: '#ffa726',
              borderRadius: '4px',
              color: '#1a1a1a',
              fontSize: '0.9em',
            }}
          >
            ⚠️ ReShade core isn't installed — {count} patched game
            {count === 1 ? '' : 's'} won't work until you reinstall it.
          </div>
        </PanelSectionRow>
      )}

      {loading && count === 0 && (
        <PanelSectionRow>
          <div style={{ fontSize: '0.9em', opacity: 0.7 }}>
            Scanning game libraries…
          </div>
        </PanelSectionRow>
      )}

      {error && (
        <PanelSectionRow>
          <div style={{ color: '#ff6b6b', fontSize: '0.9em' }}>
            {error}
            <ButtonItem layout="below" onClick={() => refresh(true)}>
              🔄 Scan
            </ButtonItem>
          </div>
        </PanelSectionRow>
      )}

      {rows.map(([key, entry]) => {
        const warning = patchedWarning(entry);
        return (
          <PanelSectionRow key={key}>
            <div
              style={{
                padding: '8px',
                marginBottom: '4px',
                backgroundColor: 'var(--decky-highlighted-ui-bg)',
                borderRadius: '4px',
                border: '1px solid var(--decky-subtle-border)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 'bold',
                }}
              >
                <span>{entry.name}</span>
                <span
                  style={{
                    fontSize: '0.7em',
                    fontWeight: 'normal',
                    padding: '1px 6px',
                    borderRadius: '3px',
                    backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  }}
                >
                  {KIND_LABELS[entry.kind] || entry.kind}
                </span>
                {warning && <span>⚠️</span>}
              </div>
              <div style={{ fontSize: '0.85em', opacity: 0.8 }}>
                DLL: {entry.dll || 'unknown'} ·{' '}
                {formatRelativeDate(entry.patched_at)}
              </div>
              {warning && (
                <div style={{ fontSize: '0.8em', color: '#ffa726' }}>
                  {warning}
                </div>
              )}
            </div>
            <ButtonItem layout="below" onClick={() => handleUninstall(entry)}>
              Uninstall
            </ButtonItem>
          </PanelSectionRow>
        );
      })}

      {result && (
        <PanelSectionRow>
          <div
            style={{
              padding: '8px',
              marginTop: '8px',
              backgroundColor: 'var(--decky-selected-ui-bg)',
              borderRadius: '4px',
              fontSize: '0.9em',
            }}
          >
            {result}
          </div>
        </PanelSectionRow>
      )}

      {!loading && !error && count === 0 && (
        <PanelSectionRow>
          <div style={{ fontSize: '0.9em', opacity: 0.7 }}>
            No patched games found. Patch a game from the sections below.
          </div>
        </PanelSectionRow>
      )}

      <PanelSectionRow>
        <ButtonItem
          layout="below"
          onClick={() => refresh(true)}
          disabled={loading}
        >
          🔄 Scan for patched games
        </ButtonItem>
      </PanelSectionRow>

      {scanned_at > 0 && (
        <PanelSectionRow>
          <div style={{ fontSize: '0.8em', opacity: 0.6 }}>
            Last scanned: {formatRelativeDate(scanned_at)}
          </div>
        </PanelSectionRow>
      )}
    </PanelSection>
  );
};

export default PatchedGamesSection;
