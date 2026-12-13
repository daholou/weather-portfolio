import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { resolveInitialLanguage } from '../lib/language';
import { resources } from './resources';

export const LANGUAGE_STORAGE_KEY = 'trust-meter:lang';

function readStored(): string | null {
  try {
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function syncDocument(lng: string) {
  document.documentElement.lang = lng;
  document.title = i18n.t('app.title');
}

i18n.on('languageChanged', syncDocument);

void i18n.use(initReactI18next).init({
  resources,
  lng: resolveInitialLanguage({
    search: window.location.search,
    stored: readStored(),
    navigatorLanguage: navigator.language,
  }),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes
});

export default i18n;
