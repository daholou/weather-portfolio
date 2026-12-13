import { describe, expect, it } from 'vitest';
import type { HourlyPoint, ModelValues } from '../types/weather';
import {
  combineScores,
  scoreHour,
  scoreVariable,
  spreadToScore,
  summarize,
  trustLabel,
  type HourScore,
} from './agreement';

const mv = (temperature: number | null, precipitation: number | null, wind: number | null): ModelValues => ({
  temperature,
  precipitation,
  wind,
});

const hour = (time: string, ecmwf: ModelValues, icon: ModelValues, gfs: ModelValues): HourlyPoint => ({
  time,
  values: { ecmwf, icon, gfs },
});

const scored = (time: string, score: number | null): HourScore => ({
  time,
  score,
  variables: { temperature: score, precipitation: score, wind: score },
  spreads: { temperature: null, precipitation: null, wind: null },
});

describe('spreadToScore', () => {
  it('is 100 at or below good and 0 at or above bad', () => {
    expect(spreadToScore(0, 1, 6)).toBe(100);
    expect(spreadToScore(1, 1, 6)).toBe(100);
    expect(spreadToScore(6, 1, 6)).toBe(0);
    expect(spreadToScore(20, 1, 6)).toBe(0);
  });

  it('is linear between the thresholds', () => {
    expect(spreadToScore(3.5, 1, 6)).toBeCloseTo(50);
  });
});

describe('scoreVariable', () => {
  it('returns null with fewer than two models', () => {
    expect(scoreVariable('temperature', [5, null, null])).toBeNull();
    expect(scoreVariable('temperature', [null, null, null])).toBeNull();
  });

  it('scores two models when the third is missing', () => {
    expect(scoreVariable('temperature', [5, null, 8.5])).toBeCloseTo(50);
  });

  it('uses per-variable thresholds', () => {
    expect(scoreVariable('wind', [10, 13, 11])).toBe(100);
    expect(scoreVariable('wind', [0, 20, 10])).toBe(0);
  });

  it('caps precipitation at 50 when models disagree on rain vs no rain', () => {
    expect(scoreVariable('precipitation', [0, 0.5, 0.4])).toBe(50);
  });

  it('does not cap when all models agree on rain or on dry', () => {
    expect(scoreVariable('precipitation', [1, 1.1, 1.0])).toBe(100);
    expect(scoreVariable('precipitation', [0, 0, 0.05])).toBe(100);
  });
});

describe('combineScores', () => {
  it('uses the configured weights', () => {
    expect(combineScores({ temperature: 100, precipitation: 0, wind: 0 })).toBeCloseTo(40);
  });

  it('rescales weights to the variables present', () => {
    expect(combineScores({ temperature: 100, precipitation: 50, wind: null })).toBeCloseTo(57.5 / 0.75);
  });

  it('is null when no variable is scored', () => {
    expect(combineScores({ temperature: null, precipitation: null, wind: null })).toBeNull();
  });
});

describe('scoreHour', () => {
  it('scores each variable and records spreads', () => {
    const h = hour('2026-01-01T00:00', mv(5, 0, 10), mv(6, 0, 11), mv(5.5, 0, 12));
    const s = scoreHour(h);
    expect(s.score).toBe(100);
    expect(s.spreads.temperature).toBeCloseTo(1);
    expect(s.spreads.wind).toBeCloseTo(2);
  });

  it('is null when only one model reports anything', () => {
    const empty = mv(null, null, null);
    expect(scoreHour(hour('2026-01-01T00:00', mv(5, 0, 10), empty, empty)).score).toBeNull();
  });
});

describe('trustLabel', () => {
  it('maps the boundaries', () => {
    expect(trustLabel(75)).toBe('High');
    expect(trustLabel(74.9)).toBe('Medium');
    expect(trustLabel(50)).toBe('Medium');
    expect(trustLabel(49.9)).toBe('Low');
    expect(trustLabel(null)).toBeNull();
  });
});

describe('summarize', () => {
  it('averages overall and per day, skipping unscored hours', () => {
    const s = summarize([
      scored('2026-01-01T00:00', 100),
      scored('2026-01-01T01:00', 60),
      scored('2026-01-02T00:00', 20),
      scored('2026-01-02T01:00', null),
      scored('2026-01-03T00:00', null),
    ]);
    expect(s.overall).toBe(60);
    expect(s.label).toBe('Medium');
    expect(s.scoredHours).toBe(3);
    expect(s.days).toEqual([
      { date: '2026-01-01', score: 80, label: 'High' },
      { date: '2026-01-02', score: 20, label: 'Low' },
      { date: '2026-01-03', score: null, label: null },
    ]);
  });

  it('handles empty input', () => {
    expect(summarize([])).toEqual({ overall: null, label: null, days: [], scoredHours: 0 });
  });
});
