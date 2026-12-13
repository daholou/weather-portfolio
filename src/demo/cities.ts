import { countryName } from '../lib/format';
import type { Language } from '../lib/language';
import type { City } from '../types/weather';

export const DEMO_CITIES: City[] = [
  { id: 1, name: 'Paris', country: 'France', countryCode: 'FR', admin1: 'Île-de-France', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris' },
  { id: 2, name: 'Berlin', country: 'Germany', countryCode: 'DE', admin1: 'Berlin', latitude: 52.52, longitude: 13.41, timezone: 'Europe/Berlin' },
  { id: 3, name: 'New York', country: 'United States', countryCode: 'US', admin1: 'New York', latitude: 40.71, longitude: -74.01, timezone: 'America/New_York' },
  { id: 4, name: 'Tokyo', country: 'Japan', countryCode: 'JP', admin1: 'Tokyo', latitude: 35.69, longitude: 139.69, timezone: 'Asia/Tokyo' },
  { id: 5, name: 'Cotonou', country: 'Benin', countryCode: 'BJ', admin1: 'Littoral', latitude: 6.37, longitude: 2.42, timezone: 'Africa/Porto-Novo' },
];

/** Matches the city name, or the country name in English or in the given language. */
export function searchDemoCities(query: string, language: Language = 'en'): City[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return DEMO_CITIES.filter((c) =>
    [c.name, c.country, countryName(c, language)].some((s) => s.toLowerCase().includes(q)),
  );
}
