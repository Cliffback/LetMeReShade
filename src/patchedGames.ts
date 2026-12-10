import { callable } from '@decky/api';
import { useEffect, useSyncExternalStore } from 'react';

export type PatchedGameKind = 'steam' | 'nonsteam' | 'heroic';

export interface PatchedGameEntry {
  kind: PatchedGameKind;
  appid: string;
  name: string;
  game_path: string;
  dir: string;
  exe: string;
  dll: string;
  arch: string;
  container: string;
  patched_at: number;
  source: string;
  available?: boolean;
  files_ok?: boolean;
}

export interface PatchedGamesResponse {
  status: string;
  scanned_at?: number;
  entries?: Record<string, PatchedGameEntry>;
  message?: string;
}

export const listPatchedGames = callable<[boolean?], PatchedGamesResponse>(
  'list_patched_games',
);

interface PatchedGamesState {
  entries: Record<string, PatchedGameEntry>;
  scannedAt: number;
  loading: boolean;
  error: string | null;
  loaded: boolean;
}

const initialState: PatchedGamesState = {
  entries: {},
  scannedAt: 0,
  loading: false,
  error: null,
  loaded: false,
};

let state: PatchedGamesState = initialState;
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: PatchedGamesState) {
  state = next;
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): PatchedGamesState {
  return state;
}

export function patchedKey(kind: PatchedGameKind, id: string): string {
  return `${kind}:${id}`;
}

export function steamPatchedKey(appid: string): string {
  return patchedKey('steam', appid);
}

export function nonSteamPatchedKey(appid: string): string {
  return patchedKey('nonsteam', appid);
}

export function heroicPatchedKey(gamePath: string): string {
  return patchedKey('heroic', gamePath);
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function startOfDay(date: Date): number {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
}

/** Format a Unix timestamp (seconds) as a short, human relative date. */
export function formatRelativeDate(timestampSeconds: number): string {
  if (!timestampSeconds) return 'unknown';
  const date = new Date(timestampSeconds * 1000);
  if (Number.isNaN(date.getTime())) return 'unknown';

  const days = Math.round(
    (startOfDay(new Date()) - startOfDay(date)) / (24 * 60 * 60 * 1000),
  );
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** One-line status used under each game selector. */
export function patchedStatusText(entry: PatchedGameEntry): string {
  if (entry.available === false) {
    return '⚠️ Game library not mounted';
  }
  if (entry.files_ok === false) {
    return '⚠️ ReShade launch config set, files missing';
  }
  const dll = entry.dll || 'unknown';
  return `✅ ReShade installed — ${dll} · ${formatRelativeDate(entry.patched_at)}`;
}

/** Warning detail for the Patched Games panel, or null when the patch is healthy. */
export function patchedWarning(entry: PatchedGameEntry): string | null {
  if (entry.available === false) return 'Library not mounted';
  if (entry.files_ok === false) return 'Files missing';
  return null;
}

export async function refreshPatchedGames(force = false): Promise<void> {
  if (inFlight) {
    if (!force) return inFlight;
    // Let the current request settle, then force a real rescan.
    try {
      await inFlight;
    } catch {
      // Ignore: the follow-up request reports errors through state.
    }
    if (inFlight) return inFlight;
  }

  const request = (async () => {
    setState({ ...state, loading: true, error: null });
    try {
      const response = await listPatchedGames(force);
      if (response && response.status === 'success') {
        setState({
          entries: response.entries || {},
          scannedAt: response.scanned_at ?? Math.floor(Date.now() / 1000),
          loading: false,
          error: null,
          loaded: true,
        });
      } else {
        setState({
          ...state,
          loading: false,
          error: response?.message || 'Failed to load patched games',
        });
      }
    } catch (error) {
      // Keep the previous entries so a transient failure does not blank the UI.
      setState({ ...state, loading: false, error: String(error) });
    } finally {
      inFlight = null;
    }
  })();

  inFlight = request;
  return request;
}

export function usePatchedGames() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    if (!snapshot.loaded && !snapshot.loading) {
      refreshPatchedGames();
    }
  }, [snapshot.loaded, snapshot.loading]);

  return {
    entries: snapshot.entries,
    scanned_at: snapshot.scannedAt,
    loading: snapshot.loading,
    error: snapshot.error,
    refresh: refreshPatchedGames,
  };
}
