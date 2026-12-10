import { describe, expect, it } from 'vitest';
import {
  compareVersions,
  getLatestVersion,
  getVersionOptions,
} from '../versionOptions';

describe('compareVersions', () => {
  it('treats a newer major.minor.patch as greater', () => {
    expect(compareVersions('6.10.0', '6.9.1')).toBeGreaterThan(0);
  });

  it('treats an older major.minor.patch as less', () => {
    expect(compareVersions('6.9.1', '6.10.0')).toBeLessThan(0);
  });

  it('returns 0 for equal versions', () => {
    expect(compareVersions('6.8.0', '6.8.0')).toBe(0);
  });

  it('treats a missing segment as 0', () => {
    expect(compareVersions('6.8', '6.8.0')).toBe(0);
  });

  it('compares a 3-segment version against a 4-segment version by the extra segment', () => {
    expect(compareVersions('6.8.0', '6.8.0.1')).toBeLessThan(0);
    expect(compareVersions('6.8.0.1', '6.8.0')).toBeGreaterThan(0);
  });
});

describe('getVersionOptions', () => {
  it('returns versions in strictly descending order', () => {
    const values = getVersionOptions().map((option) => option.value);

    expect(values.length).toBeGreaterThan(1);
    for (let i = 1; i < values.length; i++) {
      expect(compareVersions(values[i - 1], values[i])).toBeGreaterThan(0);
    }
  });

  it('labels every option as ReShade <value>', () => {
    for (const option of getVersionOptions()) {
      expect(option.label).toBe(`ReShade ${option.value}`);
    }
  });
});

describe('getLatestVersion', () => {
  it('equals the first option from getVersionOptions', () => {
    expect(getLatestVersion()).toBe(getVersionOptions()[0]?.value);
  });
});
