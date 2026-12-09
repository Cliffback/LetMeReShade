// Stand-in for @decky/api used by the visual harness.
// Every callable resolves from the scenario that Playwright injects as
// window.__FIXTURE__ before the page loads (see visual/fixtures).

import type { Fixture, FixtureResponse } from '../fixtures/types';

declare global {
  interface Window {
    __FIXTURE__?: Fixture;
    __CALLS__?: { name: string; args: unknown[] }[];
  }
}

function resolve(name: string, args: unknown[]): Promise<unknown> {
  window.__CALLS__ ??= [];
  window.__CALLS__.push({ name, args });

  const response: FixtureResponse | undefined =
    window.__FIXTURE__?.responses[name];

  if (response === undefined) {
    return Promise.resolve({ status: 'success' });
  }
  if (typeof response === 'object' && response !== null) {
    if ('$pending' in response) return new Promise(() => {});
    if ('$throw' in response) {
      return Promise.reject(new Error(String(response.$throw)));
    }
  }
  return Promise.resolve(structuredClone(response));
}

export function callable<Args extends unknown[], Return>(
  name: string,
): (...args: Args) => Promise<Return> {
  return (...args: Args) => resolve(name, args) as Promise<Return>;
}

export function definePlugin<T>(fn: () => T): T {
  return fn();
}

export const toaster = { toast: () => {} };
