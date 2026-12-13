import type { City } from '../types/weather';
import type { Language } from './language';

const cache = new Map<string, Intl.DateTimeFormat | Intl.NumberFormat | Intl.DisplayNames>();

function cached<T extends Intl.DateTimeFormat | Intl.NumberFormat | Intl.DisplayNames>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

/** Local date string "YYYY-MM-DD…" as a UTC Date, so the browser's timezone never shifts the day. */
function utcDate(isoLocal: string): Date {
  const [y, m, d] = isoLocal.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function weekday(isoLocal: string, lang: Language): string {
  const fmt = cached(`wd:${lang}`, () => new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' }));
  return fmt.format(utcDate(isoLocal));
}

/** "2026-01-01T13:00" → "Thu 13:00" / "jeu. 13:00" */
export function formatHour(isoLocal: string, lang: Language): string {
  return `${weekday(isoLocal, lang)} ${isoLocal.slice(11, 16)}`;
}

/** "2026-01-01" → "Thu 1" / "jeu. 1" */
export function formatDay(isoDate: string, lang: Language): string {
  return `${weekday(isoDate, lang)} ${Number(isoDate.slice(8, 10))}`;
}

/** One decimal, with the language's decimal separator: "3.1 °C" / "3,1 °C". */
export function formatValue(value: number | null, unit: string, lang: Language): string {
  if (value === null) return '—';
  const fmt = cached(
    `num:${lang}`,
    () => new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }),
  );
  // Small negatives that round to zero would print as "-0.0".
  const shown = Math.round(value * 10) === 0 ? 0 : value;
  return `${fmt.format(shown)} ${unit}`;
}

export function formatScore(score: number | null): string {
  return score === null ? '—' : String(Math.round(score));
}

/** Country name in the UI language when a country code is known, otherwise the stored name. */
export function countryName(city: City, lang: Language): string {
  if (!city.countryCode) return city.country;
  try {
    const names = cached(`region:${lang}`, () => new Intl.DisplayNames(lang, { type: 'region' }));
    return names.of(city.countryCode.toUpperCase()) ?? city.country;
  } catch {
    return city.country;
  }
}

/** "Paris, Île-de-France, France" with the country in the UI language. */
export function cityLabel(city: City, lang: Language): string {
  return [city.name, city.admin1, countryName(city, lang)].filter(Boolean).join(', ');
}
