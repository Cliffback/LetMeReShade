// Dropdown data values for the Steam game executable picker. A manual pick
// carries a prefix so it never collides with a detected entry for the same
// path, which would otherwise make one of the two unreachable.

export const MANUAL_OPTION_PREFIX = 'manual:';

export interface ExecutableSelection {
  selectedExecutablePath: string;
  manualExecutablePath: string;
}

export const manualOptionValue = (path: string) =>
  `${MANUAL_OPTION_PREFIX}${path}`;

export function resolveExecutableSelection(
  data: string,
  manualExecutablePath: string,
): ExecutableSelection {
  if (data.startsWith(MANUAL_OPTION_PREFIX)) {
    const realPath = data.slice(MANUAL_OPTION_PREFIX.length);
    return {
      selectedExecutablePath: realPath,
      manualExecutablePath: manualExecutablePath || realPath,
    };
  }

  return { selectedExecutablePath: data, manualExecutablePath: '' };
}
