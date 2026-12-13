import { describe, expect, it } from 'vitest';
import { clamp, mean, present, spread } from './stats';

describe('stats', () => {
  it('clamps to the range', () => {
    expect(clamp(-5, 0, 100)).toBe(0);
    expect(clamp(150, 0, 100)).toBe(100);
    expect(clamp(42, 0, 100)).toBe(42);
  });

  it('keeps only finite numbers', () => {
    expect(present([1, null, undefined, NaN, Infinity, 0])).toEqual([1, 0]);
  });

  it('computes spread and mean, null when empty', () => {
    expect(spread([3, -1, 2])).toBe(4);
    expect(spread([5])).toBe(0);
    expect(spread([])).toBeNull();
    expect(mean([1, 2, 3])).toBe(2);
    expect(mean([])).toBeNull();
  });
});
