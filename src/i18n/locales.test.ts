import { describe, expect, it } from 'vitest';
import { en } from './locales/en';
import { fr } from './locales/fr';

type Tree = { readonly [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [k, v] of Object.entries(tree)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out.set(key, v);
    else for (const [ck, cv] of flatten(v, key)) out.set(ck, cv);
  }
  return out;
}

const placeholders = (s: string) => [...s.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();

const locales = { en: flatten(en), fr: flatten(fr) };

describe('locales', () => {
  it('have identical key sets', () => {
    expect([...locales.fr.keys()].sort()).toEqual([...locales.en.keys()].sort());
  });

  it('have no empty strings', () => {
    for (const [lang, strings] of Object.entries(locales)) {
      for (const [key, value] of strings) expect(value.trim(), `${lang}:${key}`).not.toBe('');
    }
  });

  it('use the same {{placeholders}} for each key', () => {
    for (const [key, value] of locales.en) {
      expect(placeholders(locales.fr.get(key)!), key).toEqual(placeholders(value));
    }
  });

  it('translate the trust labels used as internal keys', () => {
    expect(Object.keys(en.trust.labels).sort()).toEqual(['High', 'Low', 'Medium']);
  });
});
