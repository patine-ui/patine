import { fanAngle, fanHit, fanLands, fanShare, fanStep, fanUnder, isPull } from './fan.utils';

const FOUR = { count: 4, start: -12, step: 22, edge: 10, sign: 1, still: false };
const rad = (degrees: number) => (degrees * Math.PI) / 180;
/** A point `reach` out from the pivot, `degrees` clockwise from up. */
const at = (degrees: number, reach = 80): [number, number] => [Math.sin(rad(degrees)) * reach, -Math.cos(rad(degrees)) * reach];

it('keeps its step until the items would pass the spread', () => {
  expect(fanStep(1, 78, 22)).toBe(0);
  expect(fanStep(3, 78, 22)).toBe(22);
  expect(fanStep(7, 78, 22)).toBe(13);
});

it('points each item, mirrored right to left, and straight up when nothing turns', () => {
  expect(fanAngle(2, FOUR)).toBeCloseTo(rad(32));
  expect(fanAngle(2, { ...FOUR, sign: -1 })).toBeCloseTo(rad(-32));
  expect(fanAngle(2, { ...FOUR, hangs: [0, 0, 8, 0] })).toBeCloseTo(rad(40));
  expect(fanAngle(2, { ...FOUR, still: true })).toBe(0);
});

describe('which item is under the finger', () => {
  it('is the last one whose edge the finger is past', () => {
    expect([-12, 8, 30, 52, 110].map((degrees) => fanHit(...at(degrees), FOUR))).toEqual([0, 1, 2, 3, 3]);
  });

  it('counts the part of an item before the pivot as its own', () => {
    // The third points at 32 and starts 10pt before the pivot, about 7 degrees at this reach.
    expect(fanHit(...at(26), FOUR)).toBe(2);
    expect(fanHit(...at(26), { ...FOUR, edge: 0 })).toBe(1);
  });

  it('is the one behind where an item hangs off its place', () => {
    expect(fanHit(...at(34), { ...FOUR, edge: 0 })).toBe(2);
    expect(fanHit(...at(34), { ...FOUR, edge: 0, hangs: [0, 0, 8, 0] })).toBe(1);
  });

  it('is mirrored right to left', () => {
    const [x, y] = at(30);
    expect(fanHit(-x, y, { ...FOUR, sign: -1 })).toBe(2);
  });

  it('goes by the row when nothing turns', () => {
    const row = { ...FOUR, still: true };
    expect([0, 40, 100, 160].map((x) => fanHit(x, -40, row))).toEqual([0, 1, 2, 3]);
    expect(fanHit(-100, -40, { ...row, sign: -1 })).toBe(2);
  });
});

it('pulls outward along an item and fans across it', () => {
  expect(isPull(0, -10, 0)).toBe(true);
  expect(isPull(0, 10, 0)).toBe(false);
  expect(isPull(10, -2, 0)).toBe(false);
  expect(isPull(10, 0, rad(60))).toBe(true);
  expect(isPull(-10, 0, rad(60))).toBe(false);
});

it('gives a little past either end', () => {
  expect(fanUnder(0.4)).toBe(0.4);
  expect(fanUnder(2)).toBeCloseTo(1.15);
  expect(fanUnder(-1)).toBeCloseTo(-0.15);
});

it('lands by a flick, or by the half', () => {
  expect(fanLands(0.2, 0.5)).toBe(true);
  expect(fanLands(0.9, -0.5)).toBe(false);
  expect(fanLands(0.6, -0.1)).toBe(true);
  expect(fanLands(0.4, 0.1)).toBe(false);
});

it('parts by the degrees it is asked for', () => {
  expect(fanShare(4, FOUR)).toBeCloseTo(4 / 66);
  expect(fanShare(4, { count: 1, step: 0 })).toBe(0);
});
