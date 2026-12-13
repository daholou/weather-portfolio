import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_STORAGE_KEY } from '../i18n';
import { toLanguage, type Language } from '../lib/language';

export function useLanguage(): [Language, (lng: Language) => void] {
  const { i18n } = useTranslation();
  const language = toLanguage(i18n.resolvedLanguage) ?? 'en';
  const setLanguage = useCallback(
    (lng: Language) => {
      void i18n.changeLanguage(lng);
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
      } catch {
        /* storage unavailable: keep in-memory choice only */
      }
    },
    [i18n],
  );
  return [language, setLanguage];
}
