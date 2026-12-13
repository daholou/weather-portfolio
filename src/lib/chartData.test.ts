import { describe, expect, it } from 'vitest';
import type { HourScore } from './agreement';
import { buildChartRows } from './chartData';

const hours = [
  {
    time: '2026-01-01T00:00',
    values: {
      ecmwf: { temperature: 4, precipitation: 0, wind: 10 },
      icon: { temperature: 6, precipitation: 0, wind: 12 },
      gfs: { temperature: null, precipitation: 0, wind: 8 },
    },
  },
  {
    time: '2026-01-01T01:00',
    values: {
      ecmwf: { temperature: 4, precipitation: 0, wind: 10 },
      icon: { temperature: null, precipitation: 0, wind: 12 },
      gfs: { temperature: null, precipitation: 0, wind: 8 },
    },
  },
];

const scores = [{ score: 90 }, { score: null }] as HourScore[];

describe('buildChartRows', () => {
  it('builds model values, band, spread and score for the variable', () => {
    const rows = buildChartRows(hours, scores, 'temperature');
    expect(rows[0]).toEqual({
      time: '2026-01-01T00:00',
      ecmwf: 4,
      icon: 6,
      gfs: null,
      band: [4, 6],
      spread: 2,
      score: 90,
    });
  });

  it('has no band with fewer than two values', () => {
    const [, row] = buildChartRows(hours, scores, 'temperature');
    expect(row.band).toBeNull();
    expect(row.spread).toBeNull();
  });
});
