import { dimAt } from './sheet.motion';

describe('dimAt', () => {
  it('fades from the top stop to the lowest one, and from there to nothing', () => {
    const dim = { top: 0, low: 400, bottom: 800, strength: 0.5 };
    expect([-20, 0, 200, 400, 600, 800, 900].map((shift) => dimAt(shift, dim))).toEqual([1, 1, 0.75, 0.5, 0.25, 0, 0]);
  });

  it('fades straight out with one stop', () => {
    expect(dimAt(100, { top: 0, low: 0, bottom: 400, strength: 0.5 })).toBe(0.75);
  });
});
