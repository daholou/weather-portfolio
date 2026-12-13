import { describe, expect, it } from 'vitest';
import { hashString, mulberry32 } from './prng';

describe('prng', () => {
  it('gives the same sequence for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = Array.from({ length: 5 }, a);
    expect(Array.from({ length: 5 }, b)).toEqual(seqA);
    expect(seqA.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it('gives different sequences for different seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });

  it('hashes strings deterministically', () => {
    expect(hashString('Paris')).toBe(hashString('Paris'));
    expect(hashString('Paris')).not.toBe(hashString('Berlin'));
  });
});
