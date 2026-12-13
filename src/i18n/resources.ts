import type { Language } from '../lib/language';
import { en, type Translations } from './locales/en';
import { fr } from './locales/fr';

export const resources = {
  en: { translation: en },
  fr: { translation: fr },
} satisfies Record<Language, { translation: Translations }>;
