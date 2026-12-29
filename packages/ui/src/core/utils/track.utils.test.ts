import { beyond, clamp, clamp01, lerp, roundTo, stepDecimals, toFraction } from './track.utils';

describe('track utils', () => {
  it('clamps into a range', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(2)).toBe(1);
  });

  it('goes a part of the way', () => {
    expect(lerp(10, 20, 0.25)).toBe(12.5);
  });

  it('turns a touch along a length into a fraction, 0 before the length is known', () => {
    expect(toFraction(50, 200)).toBe(0.25);
    expect(toFraction(-10, 200)).toBe(0);
    expect(toFraction(300, 200)).toBe(1);
    expect(toFraction(50, 0)).toBe(0);
  });

  it('rounds away float noise, to as many decimals as a step has', () => {
    expect(roundTo(0.1 + 0.2, 1)).toBe(0.3);
    expect(stepDecimals(0.25)).toBe(2);
    expect(stepDecimals(5)).toBe(0);
    expect(stepDecimals(1e-7)).toBe(7);
  });

  it('says how far a move is past the slop, on either side', () => {
    expect(beyond(45, 6)).toBe(39);
    expect(beyond(-45, 6)).toBe(-39);
    expect(Math.abs(beyond(4, 6))).toBe(0);
  });
});
