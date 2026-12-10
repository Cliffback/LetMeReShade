import { describe, expect, it } from 'vitest';

import { resolveExecutableSelection } from '../executableSelection';

const REPLACED = '/games/REPLACED Demo/Replaced.exe';

describe('resolveExecutableSelection', () => {
  it('clears the manual pick when a detected entry is chosen', () => {
    expect(resolveExecutableSelection(REPLACED, REPLACED)).toEqual({
      selectedExecutablePath: REPLACED,
      manualExecutablePath: '',
    });
  });

  it('keeps the manual pick and stores the real path when the manual entry is chosen', () => {
    expect(resolveExecutableSelection(`manual:${REPLACED}`, REPLACED)).toEqual({
      selectedExecutablePath: REPLACED,
      manualExecutablePath: REPLACED,
    });
  });
});
