/**
 * Theme rules. `index.html` repeats `resolveInitialPreference` + `resolveTheme` in a tiny inline
 * script (so the right theme is applied before first paint): keep both in sync.
 */
export const THEME_STORAGE_KEY = 'trust-meter:theme';
export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number];
export type Theme = 'light' | 'dark';

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value);
}

interface PreferenceInputs {
  search?: string;
  stored?: string | null;
}

/** Priority: `?theme=` in the URL, then the saved choice, else follow the system. */
export function resolveInitialPreference({ search = '', stored }: PreferenceInputs): ThemePreference {
  const fromUrl = new URLSearchParams(search).get('theme');
  if (isThemePreference(fromUrl)) return fromUrl;
  if (isThemePreference(stored)) return stored;
  return 'system';
}

export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): Theme {
  if (preference === 'system') return systemPrefersDark ? 'dark' : 'light';
  return preference;
}
