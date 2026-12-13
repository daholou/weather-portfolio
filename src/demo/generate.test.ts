import { describe, expect, it } from 'vitest';
import { scoreHours, summarize } from '../lib/agreement';
import { MODEL_IDS } from '../types/weather';
import { DEMO_CITIES, searchDemoCities } from './cities';
import { DEMO_HOURS, generateForecast } from './generate';

const [paris, berlin] = DEMO_CITIES;

describe('generateForecast', () => {
  it('is deterministic for the same city', () => {
    expect(generateForecast(paris)).toEqual(generateForecast(paris));
  });

  it('differs between cities', () => {
    expect(generateForecast(paris)).not.toEqual(generateForecast(berlin));
  });

  it('produces 7 days of hourly values for every model', () => {
    const hours = generateForecast(paris);
    expect(hours).toHaveLength(DEMO_HOURS);
    expect(hours[0].time).toBe('2026-01-01T00:00');
    expect(hours[25].time).toBe('2026-01-02T01:00');
    for (const h of hours) {
      for (const m of MODEL_IDS) {
        expect(h.values[m].temperature).toEqual(expect.any(Number));
        expect(h.values[m].precipitation).toBeGreaterThanOrEqual(0);
        expect(h.values[m].wind).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('has models agreeing more on day 1 than on day 7', () => {
    for (const city of DEMO_CITIES) {
      const { days } = summarize(scoreHours(generateForecast(city)));
      expect(days[0].score!).toBeGreaterThan(days[6].score!);
    }
  });
});

describe('searchDemoCities', () => {
  it('filters by name or country, needs 2+ characters', () => {
    expect(searchDemoCities('par').map((c) => c.name)).toEqual(['Paris']);
    expect(searchDemoCities('japan').map((c) => c.name)).toEqual(['Tokyo']);
    expect(searchDemoCities('p')).toEqual([]);
  });

  it('matches country names in the UI language', () => {
    expect(searchDemoCities('allemagne', 'fr').map((c) => c.name)).toEqual(['Berlin']);
    expect(searchDemoCities('allemagne', 'en')).toEqual([]);
  });
});
