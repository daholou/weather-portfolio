import { describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import {
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  isThemePreference,
  resolveInitialPreference,
  resolveTheme,
} from './theme';

describe('resolveInitialPreference', () => {
  it('prefers ?theme= over the saved choice', () => {
    expect(resolveInitialPreference({ search: '?theme=light', stored: 'dark' })).toBe('light');
    expect(resolveInitialPreference({ search: '?demo=1&theme=system', stored: 'dark' })).toBe('system');
  });

  it('uses the saved choice next, then follows the system', () => {
    expect(resolveInitialPreference({ search: '', stored: 'dark' })).toBe('dark');
    expect(resolveInitialPreference({ stored: null })).toBe('system');
    expect(resolveInitialPreference({})).toBe('system');
  });

  it('ignores invalid values at every level', () => {
    expect(resolveInitialPreference({ search: '?theme=blue', stored: 'dark' })).toBe('dark');
    expect(resolveInitialPreference({ search: '?theme=blue', stored: 'x' })).toBe('system');
    expect(isThemePreference('DARK')).toBe(false);
  });
});

describe('resolveTheme', () => {
  it.each([
    ['light', false, 'light'],
    ['light', true, 'light'],
    ['dark', false, 'dark'],
    ['dark', true, 'dark'],
    ['system', false, 'light'],
    ['system', true, 'dark'],
  ] as const)('%s with OS dark=%s → %s', (preference, osDark, expected) => {
    expect(resolveTheme(preference, osDark)).toBe(expected);
  });
});

/** Runs index.html's inline pre-paint script against fake browser globals; returns whether it set `.dark`. */
function runInlineScript(search: string, stored: string | null, osDark: boolean, storageThrows = false): boolean {
  const script = indexHtml.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  if (!script) throw new Error('inline theme script not found in index.html');
  let dark = false;
  const fakes = {
    location: { search },
    localStorage: {
      getItem: (key: string) => {
        if (storageThrows) throw new Error('blocked');
        return key === THEME_STORAGE_KEY ? stored : null;
      },
    },
    matchMedia: (query: string) => ({ matches: query === '(prefers-color-scheme: dark)' && osDark }),
    document: { documentElement: { classList: { toggle: (cls: string, on: boolean) => cls === 'dark' && (dark = on) } } },
  };
  new Function(...Object.keys(fakes), script)(...Object.values(fakes));
  return dark;
}

describe('index.html inline theme script', () => {
  const searches = ['', '?theme=light', '?theme=dark', '?theme=system', '?theme=blue'];
  const stored = [null, ...THEME_PREFERENCES, 'x'];

  it('matches lib/theme.ts for every combination of URL, saved choice and OS setting', () => {
    for (const search of searches) {
      for (const s of stored) {
        for (const osDark of [false, true]) {
          const expected = resolveTheme(resolveInitialPreference({ search, stored: s }), osDark) === 'dark';
          expect(runInlineScript(search, s, osDark), `${search} | ${s} | osDark=${osDark}`).toBe(expected);
        }
      }
    }
  });

  it('falls back to the system setting when storage is unavailable', () => {
    expect(runInlineScript('', 'dark', true, true)).toBe(true);
    expect(runInlineScript('', 'dark', false, true)).toBe(false);
  });
});
