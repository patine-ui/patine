import { FLIP_GIVE, flickMs, halfOf, landedOn, lowerFace, restingFace, riffleFrom, thumbedTo } from './flip.utils';

it('turns from the whole face it has passed', () => {
  expect(lowerFace(2)).toBe(2);
  expect(lowerFace(2.4)).toBe(2);
  expect(lowerFace(-0.05)).toBe(-1);
});

it('is under the finger between its ends, and gives at most 18 degrees past them', () => {
  expect(thumbedTo(1.37, 4)).toBe(1.37);
  expect(thumbedTo(-0.02, 4)).toBeGreaterThan(-0.02);
  expect(thumbedTo(-50, 4)).toBeGreaterThan(-FLIP_GIVE);
  expect(thumbedTo(-50, 4)).toBeLessThan(-0.09);
  expect(thumbedTo(50, 4)).toBeCloseTo(4 + FLIP_GIVE, 2);
  expect(thumbedTo(3, 0)).toBeLessThan(FLIP_GIVE);
});

describe('let go', () => {
  const letGo = (at: number, pointsASecond: number, more = {}) =>
    restingFace({ at, speed: pointsASecond / 1000, travel: 56, last: 9, most: 6, ...more });

  it('goes to the nearest face when slow', () => {
    expect([letGo(2.4, 0), letGo(2.6, 0), letGo(2.6, -150)]).toEqual([2, 3, 3]);
  });
  it('goes on the way it was going over 200 points a second', () => {
    expect([letGo(2.1, 250), letGo(2.9, -250)]).toEqual([3, 2]);
  });
  it('riffles on over 500, at most `most` flaps and never past an end', () => {
    expect(letGo(1, 1000)).toBe(4);
    expect(letGo(1, 9000)).toBe(7);
    expect(letGo(1, 9000, { most: 2 })).toBe(3);
    expect(letGo(5, 9000)).toBe(9);
    expect(letGo(2, -9000)).toBe(0);
  });
  it('begins a flick at the finger’s speed, and never drops a flap faster than it can be seen', () => {
    // 1 point a ms over 56 a flap: 3 flaps at half that on average.
    expect(flickMs(3, 1, 56)).toBeCloseTo(336);
    expect(flickMs(3, 0.6, 56)).toBe(360);
    expect(flickMs(-6, 20, 56)).toBe(360);
    expect(flickMs(1, 20, 56)).toBe(60);
  });
});

it('skips to the last four flaps of a long way', () => {
  expect([riffleFrom(1, 9), riffleFrom(9, 1), riffleFrom(1, 5), riffleFrom(1.5, 5)]).toEqual([5, 5, 1, 1.5]);
});

it('lands on a face it comes to, and not on one it leaves', () => {
  expect(landedOn(2.9, 3)).toBe(3);
  expect(landedOn(2.9, 3.2)).toBe(3);
  expect(landedOn(3, 3.2)).toBeNull();
  expect(landedOn(2.1, 2)).toBe(2);
  expect(landedOn(2.1, 1.9)).toBe(2);
  expect(landedOn(2, 1.9)).toBeNull();
  expect(landedOn(4.05, 4)).toBe(4);
  expect(landedOn(2, 2)).toBeNull();
});

describe('the halves of a face', () => {
  it('has one flap at any angle: this face’s top half, then the next one’s bottom half', () => {
    for (let at = 0.02; at < 1; at += 0.04) {
      const falls = halfOf('top', at);
      const lands = halfOf('bottom', at - 1);
      expect(falls.seen).toBe(at < 0.5);
      expect(lands.seen).toBe(at > 0.5);
      if (falls.seen) expect(falls.degrees).toBeCloseTo(-180 * at);
      if (lands.seen) expect(lands.degrees).toBeCloseTo(180 * (1 - at));
      // Under them the next top half and this bottom half lie still.
      expect(halfOf('top', at - 1)).toMatchObject({ seen: true, degrees: 0, shade: 0 });
      expect(halfOf('bottom', at)).toMatchObject({ seen: true, degrees: 0 });
    }
  });
  it('is darkest edge-on, on the flap and on what it lands on', () => {
    expect(halfOf('top', 0.5).shade).toBeCloseTo(1);
    expect(halfOf('bottom', 0.5).shade).toBeCloseTo(1);
    expect(halfOf('top', 0.25).shade).toBeCloseTo(halfOf('bottom', -0.75).shade);
    expect(halfOf('top', 0).shade).toBe(0);
    expect(halfOf('bottom', 1).shade).toBe(0);
  });
});
