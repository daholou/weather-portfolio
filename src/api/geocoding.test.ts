import { describe, expect, it } from 'vitest';
import { buildGeocodingUrl, mapGeocoding } from './geocoding';

describe('geocoding', () => {
  it('builds the search URL in English by default', () => {
    const url = new URL(buildGeocodingUrl('São Paulo'));
    expect(url.hostname).toBe('geocoding-api.open-meteo.com');
    expect(url.searchParams.get('name')).toBe('São Paulo');
    expect(url.searchParams.get('count')).toBe('5');
    expect(url.searchParams.get('language')).toBe('en');
  });

  it('asks for results in the UI language', () => {
    expect(new URL(buildGeocodingUrl('Londres', 'fr')).searchParams.get('language')).toBe('fr');
  });

  it('maps results to cities, including the country code', () => {
    const cities = mapGeocoding({
      results: [
        { id: 7, name: 'Paris', country: 'France', country_code: 'FR', admin1: 'Île-de-France', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris' },
      ],
    });
    expect(cities).toEqual([
      { id: 7, name: 'Paris', country: 'France', countryCode: 'FR', admin1: 'Île-de-France', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris' },
    ]);
  });

  it('tolerates missing optional fields', () => {
    const [city] = mapGeocoding({ results: [{ id: 1, name: 'Somewhere', latitude: 0, longitude: 0 }] });
    expect(city).toMatchObject({ country: '', countryCode: undefined, timezone: 'auto' });
  });

  it('returns [] when there are no results', () => {
    expect(mapGeocoding({ generationtime_ms: 0.4 })).toEqual([]);
    expect(mapGeocoding(null)).toEqual([]);
  });
});
