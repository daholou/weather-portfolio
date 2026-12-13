import { describe, expect, it } from 'vitest';
import type { City } from '../types/weather';
import fixture from './__fixtures__/forecast.json';
import { buildForecastUrl, mapForecast } from './forecast';

const city: City = { id: 1, name: 'Paris', country: 'France', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris' };

describe('buildForecastUrl', () => {
  it('requests all three models and variables', () => {
    const url = new URL(buildForecastUrl(city));
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(url.searchParams.get('models')).toBe('ecmwf_ifs025,icon_seamless,gfs_seamless');
    expect(url.searchParams.get('hourly')).toBe('temperature_2m,precipitation,wind_speed_10m');
    expect(url.searchParams.get('latitude')).toBe('48.85');
  });
});

describe('mapForecast', () => {
  const result = mapForecast(fixture, city);

  it('maps one point per hour', () => {
    expect(result.city).toBe(city);
    expect(result.hours.map((h) => h.time)).toEqual(['2026-01-01T00:00', '2026-01-01T01:00', '2026-01-01T02:00']);
  });

  it('maps model-suffixed keys to models and variables', () => {
    expect(result.hours[0].values).toEqual({
      ecmwf: { temperature: 5.1, precipitation: 0, wind: 12.0 },
      icon: { temperature: 5.4, precipitation: 0, wind: 11.2 },
      gfs: { temperature: 6.0, precipitation: 0, wind: null },
    });
  });

  it('keeps nulls and treats a missing model key as null', () => {
    expect(result.hours[1].values.ecmwf).toEqual({ temperature: null, precipitation: null, wind: null });
    expect(result.hours.every((h) => h.values.gfs.wind === null)).toBe(true);
  });

  it('returns no hours for an empty or malformed response', () => {
    expect(mapForecast({}, city).hours).toEqual([]);
    expect(mapForecast(null, city).hours).toEqual([]);
  });
});
