import { getSwipeDelta, isHorizontalSwipe, isVerticalSwipe, resist } from './swipe.utils';

describe('swipe', () => {
  it('claims clearly horizontal moves only', () => {
    expect(isHorizontalSwipe(20, 5)).toBe(true);
    expect(isHorizontalSwipe(20, 15)).toBe(false);
    expect(isHorizontalSwipe(10, 0)).toBe(false);
  });
  it('claims clearly vertical moves only', () => {
    expect(isVerticalSwipe(5, 20)).toBe(true);
    expect(isVerticalSwipe(20, 5)).toBe(false);
  });
  it('turns a long or fast swipe into a page step, mirrored in RTL', () => {
    expect(getSwipeDelta(-60, 0, false)).toBe(1);
    expect(getSwipeDelta(60, 0, false)).toBe(-1);
    expect(getSwipeDelta(-20, -0.8, false)).toBe(1);
    expect(getSwipeDelta(-60, 0, true)).toBe(-1);
    expect(getSwipeDelta(-20, -0.1, false)).toBe(0);
  });
  it('changes nothing when the finger is on its way back, however far it is', () => {
    expect(getSwipeDelta(-120, 0.3, false)).toBe(0);
    expect(getSwipeDelta(120, -0.3, true)).toBe(0);
  });
  it('gives way with the finger at first, and never past its limit', () => {
    expect(resist(0, 40)).toBe(0);
    expect(resist(2, 40)).toBeCloseTo(1.9, 1);
    expect(resist(-40, 40)).toBe(-20);
    expect(resist(4000, 40)).toBeLessThan(40);
  });
});
