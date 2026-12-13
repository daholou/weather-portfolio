import { describe, expect, it } from 'vitest';
import { buildGeocodingUrl, mapGeocoding } from './geocoding';

describe('geocoding', () => {
  it('builds the search URL', () => {
    const url = new URL(buildGeocodingUrl('São Paulo'));
    expect(url.hostname).toBe('geocoding-api.open-meteo.com');
    expect(url.searchParams.get('name')).toBe('São Paulo');
    expect(url.searchParams.get('count')).toBe('5');
  });

  it('maps results to cities', () => {
    const cities = mapGeocoding({
      results: [{ id: 7, name: 'Paris', country: 'France', admin1: 'Île-de-France', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris' }],
    });
    expect(cities).toEqual([
      { id: 7, name: 'Paris', country: 'France', admin1: 'Île-de-France', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris' },
    ]);
  });

  it('returns [] when there are no results', () => {
    expect(mapGeocoding({ generationtime_ms: 0.4 })).toEqual([]);
    expect(mapGeocoding(null)).toEqual([]);
  });
});
