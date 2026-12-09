// Replaces src/versionOptions.ts in the harness. The real one reads versions
// from package.json, which the update-reshade workflow bumps on its own.
// Pinning them here stops every ReShade bump from churning the baselines.

export interface VersionOption {
  label: string;
  value: string;
}

export function getVersionOptions(): VersionOption[] {
  return ['6.8.0', '6.7.3', '6.6.2'].map((v) => ({
    label: `ReShade ${v}`,
    value: v,
  }));
}
