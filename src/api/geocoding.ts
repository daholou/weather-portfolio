import type { Language } from '../lib/language';
import type { City, SearchOptions } from '../types/weather';
import { getJson } from './http';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

interface RawGeoResult {
  id: number;
  name: string;
  country?: string;
  country_code?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export function buildGeocodingUrl(query: string, language: Language = 'en'): string {
  const params = new URLSearchParams({ name: query, count: '5', language, format: 'json' });
  return `${GEOCODING_URL}?${params}`;
}

export function mapGeocoding(raw: unknown): City[] {
  const results = (raw as { results?: RawGeoResult[] } | null)?.results;
  if (!Array.isArray(results)) return [];
  return results.map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country ?? '',
    countryCode: r.country_code,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone ?? 'auto',
  }));
}

export async function searchCities(query: string, { language, signal }: SearchOptions = {}): Promise<City[]> {
  if (query.trim().length < 2) return [];
  return mapGeocoding(await getJson(buildGeocodingUrl(query.trim(), language), signal));
}
