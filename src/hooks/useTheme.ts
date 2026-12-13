import { useCallback, useSyncExternalStore } from 'react';
import {
  THEME_STORAGE_KEY,
  resolveInitialPreference,
  resolveTheme,
  type Theme,
  type ThemePreference,
} from '../lib/theme';

const THEME_COLORS: Record<Theme, string> = { light: '#f8fafc', dark: '#0b0f17' }; // = --color-page

const media = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function readStored(): string | null {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

let state = {
  preference: resolveInitialPreference({ search: window.location.search, stored: readStored() }),
  theme: 'light' as Theme,
};

function apply(preference: ThemePreference) {
  const theme = resolveTheme(preference, media.matches);
  state = { preference, theme };
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  listeners.forEach((l) => l());
}

apply(state.preference);
media.addEventListener('change', () => apply(state.preference)); // "System" follows the OS live

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Shared theme state: the user's preference, the theme actually shown, and a setter that persists. */
export function useTheme() {
  const current = useSyncExternalStore(subscribe, () => state);
  const setPreference = useCallback((preference: ThemePreference) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      /* storage unavailable: keep in-memory choice only */
    }
    apply(preference);
  }, []);
  return { ...current, setPreference };
}
