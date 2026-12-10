import packageJson from '../package.json';

export interface VersionOption {
  label: string;
  value: string;
}

/**
 * Compares two dot separated numeric versions.
 * Returns > 0 when a is newer than b, < 0 when older, and 0 when equal.
 * Missing segments count as 0, so 6.8 equals 6.8.0 and 6.10.0 is newer than 6.9.1.
 */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da !== db) return da - db;
  }
  return 0;
}

/**
 * Extracts versions from package.json.remote_binary entries.
 * Ignores addon installers and non-ReShade binaries.
 */
export function getVersionOptions(): VersionOption[] {
  const entries = (packageJson as any)?.remote_binary ?? [];
  const versionSet = new Set<string>();

  for (const entry of entries) {
    const name: string = entry?.name ?? '';
    // Match 'reshade_X.Y.Z.exe' but NOT 'reshade_X.Y.Z_addon.exe'
    const match = name.match(/^reshade_(\d+\.\d+\.\d+)\.exe$/i);
    if (match) {
      versionSet.add(match[1]);
    }
  }

  // Sort descending by version number
  const versions = Array.from(versionSet).sort((a, b) => compareVersions(b, a));

  return versions.map((v) => ({
    label: `ReShade ${v}`,
    value: v,
  }));
}

/** Returns the newest known ReShade version, or undefined when none exist. */
export function getLatestVersion(): string | undefined {
  return getVersionOptions()[0]?.value;
}
