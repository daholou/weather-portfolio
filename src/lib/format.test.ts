import { describe, expect, it } from 'vitest';
import type { City } from '../types/weather';
import { cityLabel, countryName, formatDay, formatHour, formatScore, formatValue } from './format';

const paris: City = {
  id: 1,
  name: 'Paris',
  country: 'France',
  countryCode: 'FR',
  admin1: 'Île-de-France',
  latitude: 48.85,
  longitude: 2.35,
  timezone: 'Europe/Paris',
};

describe('formatHour / formatDay', () => {
  it('formats in English without timezone shifts', () => {
    expect(formatHour('2026-01-01T13:00', 'en')).toBe('Thu 13:00');
    expect(formatDay('2026-01-04', 'en')).toBe('Sun 4');
  });

  it('formats in French', () => {
    expect(formatHour('2026-01-01T13:00', 'fr')).toBe('jeu. 13:00');
    expect(formatDay('2026-01-04', 'fr')).toBe('dim. 4');
  });
});

describe('formatValue', () => {
  it('uses the decimal separator of the language', () => {
    expect(formatValue(3.14, '°C', 'en')).toBe('3.1 °C');
    expect(formatValue(3.14, '°C', 'fr')).toBe('3,1 °C');
  });

  it('keeps one decimal, negatives and large values without grouping', () => {
    expect(formatValue(0, 'mm', 'fr')).toBe('0,0 mm');
    expect(formatValue(-2.25, '°C', 'en')).toBe('-2.3 °C');
    expect(formatValue(1234.56, 'km/h', 'fr')).toBe('1234,6 km/h');
  });

  it('never shows a negative zero', () => {
    expect(formatValue(-0.04, '°C', 'fr')).toBe('0,0 °C');
    expect(formatValue(-0, '°C', 'en')).toBe('0.0 °C');
  });

  it('shows a dash for missing values', () => {
    expect(formatValue(null, '°C', 'fr')).toBe('—');
  });
});

describe('formatScore', () => {
  it('rounds and shows a dash for missing', () => {
    expect(formatScore(72.6)).toBe('73');
    expect(formatScore(null)).toBe('—');
  });
});

describe('countryName / cityLabel', () => {
  it('names the country in the UI language when a code is known', () => {
    expect(countryName({ ...paris, countryCode: 'DE', country: 'Germany' }, 'fr')).toBe('Allemagne');
    expect(countryName({ ...paris, countryCode: 'us', country: 'United States' }, 'fr')).toBe('États-Unis');
  });

  it('falls back to the stored name without a code or with an invalid code', () => {
    expect(countryName({ ...paris, countryCode: undefined, country: 'Francia' }, 'fr')).toBe('Francia');
    expect(countryName({ ...paris, countryCode: 'ZZZ', country: 'Nowhere' }, 'fr')).toBe('Nowhere');
  });

  it('joins name, region and country, skipping a missing region', () => {
    expect(cityLabel(paris, 'en')).toBe('Paris, Île-de-France, France');
    expect(cityLabel({ ...paris, admin1: undefined, countryCode: 'DE' }, 'en')).toBe('Paris, Germany');
  });
});
