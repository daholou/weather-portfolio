import type { City } from '../types/weather';
import { getJson } from './http';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

interface RawGeoResult {
  id: number;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export function buildGeocodingUrl(query: string): string {
  const params = new URLSearchParams({ name: query, count: '5', language: 'en', format: 'json' });
  return `${GEOCODING_URL}?${params}`;
}

export function mapGeocoding(raw: unknown): City[] {
  const results = (raw as { results?: RawGeoResult[] } | null)?.results;
  if (!Array.isArray(results)) return [];
  return results.map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country ?? '',
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone ?? 'auto',
  }));
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  if (query.trim().length < 2) return [];
  return mapGeocoding(await getJson(buildGeocodingUrl(query.trim()), signal));
}
