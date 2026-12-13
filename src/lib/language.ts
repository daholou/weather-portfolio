export const LANGUAGES = ['en', 'fr'] as const;
export type Language = (typeof LANGUAGES)[number];

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

/** Normalizes any language tag ("fr-CA", "EN") to a supported language, or null. */
export function toLanguage(tag: string | null | undefined): Language | null {
  const base = tag?.toLowerCase().split('-')[0];
  return isLanguage(base) ? base : null;
}

interface LanguageInputs {
  search?: string;
  stored?: string | null;
  navigatorLanguage?: string;
}

/** Priority: `?lang=` in the URL, then the saved choice, then the browser language, else English. */
export function resolveInitialLanguage({ search = '', stored, navigatorLanguage }: LanguageInputs): Language {
  return (
    toLanguage(new URLSearchParams(search).get('lang')) ??
    toLanguage(stored) ??
    toLanguage(navigatorLanguage) ??
    'en'
  );
}
