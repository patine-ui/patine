import { angleOf, castAt, castShown, isLatched, liftedTo, liftSpeed, seenAt, shadeAt } from './hinge.utils';

const LID = { height: 88, angle: 118 };
/** Where the free edge is seen, in points from the hinge. */
const edge = (at: number) => 88 * Math.cos((at * 118 * Math.PI) / 180);

it('catches only past the latch', () => {
  expect(isLatched(0, 0.62)).toBe(false);
  expect(isLatched(0.62, 0.62)).toBe(false);
  expect(isLatched(0.63, 0.62)).toBe(true);
});

describe('liftedTo', () => {
  it.each([0, 10, 44, 88, 120])('keeps the free edge under a finger that went %s points', (lift) => {
    expect(edge(liftedTo(0, lift, LID))).toBeCloseTo(88 - lift);
  });

  it('goes on from where the cover was caught, both ways', () => {
    expect(edge(liftedTo(0.4, 20, LID))).toBeCloseTo(edge(0.4) - 20);
    expect(edge(liftedTo(0.4, -20, LID))).toBeCloseTo(edge(0.4) + 20);
  });

  it('stops at shut and at open', () => {
    expect(liftedTo(0, -30, LID)).toBe(0);
    expect(liftedTo(0.5, 900, LID)).toBe(1);
    expect(liftedTo(1.03, 0, LID)).toBe(1);
    expect(liftedTo(-0.02, 0, LID)).toBe(0);
  });
});

it('takes the finger’s speed, and never an endless one from a flat cover', () => {
  // Edge-on, a point is one part in the arc's length.
  expect(liftSpeed(90 / 118, 1, LID)).toBeCloseTo(1 / (88 * ((118 * Math.PI) / 180)));
  expect(Number.isFinite(liftSpeed(0, 1, LID))).toBe(true);
  expect(liftSpeed(0.5, -1, LID)).toBeLessThan(0);
});

it('bounces off the ground, and rises a little under a mouse only while shut', () => {
  expect(angleOf(-0.03, 0, 100)).toBeCloseTo(3);
  expect(angleOf(0, 1, 118)).toBe(8);
  expect(angleOf(1, 1, 118)).toBe(118);
});

it('is darkest edge-on, and its shadow leaves with it', () => {
  expect([shadeAt(0), shadeAt(90)]).toEqual([0, 0.18]);
  expect(castAt(0)).toBe(1);
  expect(castAt(118)).toBeLessThan(0.02);
  expect([castShown(0, 118), castShown(118, 118)]).toEqual([0, 0]);
  expect(castShown(20, 118)).toBeGreaterThan(0.8);
  expect(seenAt(118)).toBeLessThan(0);
  expect(seenAt(90)).not.toBe(0);
});
