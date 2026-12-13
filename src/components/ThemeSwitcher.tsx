import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../hooks/useTheme';
import { THEME_PREFERENCES, type ThemePreference } from '../lib/theme';
import { segmentButton, segmentGroup } from './ui';

const ICONS: Record<ThemePreference, ReactNode> = {
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  dark: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />,
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
};

export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { preference, setPreference } = useTheme();
  return (
    <div role="radiogroup" aria-label={t('theme.label')} className={segmentGroup}>
      {THEME_PREFERENCES.map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          aria-checked={p === preference}
          aria-label={t(`theme.${p}`)}
          title={t(`theme.${p}`)}
          onClick={() => setPreference(p)}
          className={`${segmentButton(p === preference)} px-2 py-1`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {ICONS[p]}
          </svg>
        </button>
      ))}
    </div>
  );
}
