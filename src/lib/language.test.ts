import { describe, expect, it } from 'vitest';
import { isLanguage, resolveInitialLanguage, toLanguage } from './language';

describe('toLanguage', () => {
  it('normalizes tags to a supported language', () => {
    expect(toLanguage('fr')).toBe('fr');
    expect(toLanguage('fr-CA')).toBe('fr');
    expect(toLanguage('EN-us')).toBe('en');
  });

  it('returns null for unsupported or missing values', () => {
    expect(toLanguage('de')).toBeNull();
    expect(toLanguage('')).toBeNull();
    expect(toLanguage(null)).toBeNull();
    expect(toLanguage(undefined)).toBeNull();
    expect(isLanguage('xx')).toBe(false);
  });
});

describe('resolveInitialLanguage', () => {
  it('prefers ?lang= over the saved choice and the browser', () => {
    expect(resolveInitialLanguage({ search: '?lang=en', stored: 'fr', navigatorLanguage: 'fr-FR' })).toBe('en');
    expect(resolveInitialLanguage({ search: '?demo=1&lang=fr', stored: 'en' })).toBe('fr');
  });

  it('uses the saved choice next', () => {
    expect(resolveInitialLanguage({ search: '', stored: 'fr', navigatorLanguage: 'en-US' })).toBe('fr');
  });

  it('then the browser language', () => {
    expect(resolveInitialLanguage({ navigatorLanguage: 'fr-BE' })).toBe('fr');
    expect(resolveInitialLanguage({ navigatorLanguage: 'en-GB' })).toBe('en');
  });

  it('skips unsupported values at every level and defaults to English', () => {
    expect(resolveInitialLanguage({ search: '?lang=de', stored: 'xx', navigatorLanguage: 'fr' })).toBe('fr');
    expect(resolveInitialLanguage({ search: '?lang=de', stored: 'xx', navigatorLanguage: 'es-ES' })).toBe('en');
    expect(resolveInitialLanguage({})).toBe('en');
  });
});
