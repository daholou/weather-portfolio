import { describe, expect, it } from 'vitest';
import { formatDay, formatHour, formatScore, formatValue } from './format';

describe('format', () => {
  it('formats local times without timezone shifts', () => {
    expect(formatHour('2026-01-01T13:00')).toBe('Thu 13:00');
    expect(formatDay('2026-01-04')).toBe('Sun 4');
  });

  it('formats values and scores, with a dash for missing', () => {
    expect(formatValue(3.14, '°C')).toBe('3.1 °C');
    expect(formatValue(null, '°C')).toBe('—');
    expect(formatScore(72.6)).toBe('73');
    expect(formatScore(null)).toBe('—');
  });
});
