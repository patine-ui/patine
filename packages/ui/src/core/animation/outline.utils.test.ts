import { outlineArc, outlineCorner, outlineShare, outlineSide } from './outline.utils';

const SIZE = { width: 600, height: 88, radius: 28 };
const PARTS = [0, 1, 2, 3, 4, 5, 6, 7];

it('draws the edge part after part, clockwise from the top', () => {
  expect(PARTS.map((part) => outlineShare(part, 0, SIZE))).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  expect(PARTS.map((part) => outlineShare(part, 1, SIZE)).every((share) => share > 0.999)).toBe(true);
  const half = PARTS.map((part) => outlineShare(part, 0.5, SIZE));
  expect(half.slice(0, 4).every((share) => share > 0.999)).toBe(true);
  expect(half.slice(4).every((share) => share < 0.001)).toBe(true);
});

it('has no sides on a circle, and still closes', () => {
  const circle = { width: 100, height: 100, radius: 50 };
  expect(outlineShare(0, 1, circle)).toBe(0);
  expect(outlineShare(1, 0.125, circle)).toBeCloseTo(0.5);
  expect(outlineShare(7, 1, circle)).toBeCloseTo(1);
});

it('grows each side the way the line runs, a little under the corners at its ends', () => {
  expect(outlineSide(0, 0, SIZE, 2).width).toBe(0);
  expect(outlineSide(0, 0.5, SIZE, 2)).toEqual({ top: 0, left: 27.5, width: 273, height: 2 });
  expect(outlineSide(2, 1, SIZE, 2)).toEqual({ top: 27.5, left: 598, width: 2, height: 33 });
  expect(outlineSide(4, 0.5, SIZE, 2)).toEqual({ top: 86, left: 299.5, width: 273, height: 2 });
  expect(outlineSide(6, 0.5, SIZE, 2)).toEqual({ top: 43.5, left: 0, width: 2, height: 17 });
});

it('turns a quarter into the window of each corner', () => {
  expect(PARTS.filter((part) => part % 2).map((part) => outlineArc(part, 1, SIZE).transform)).toEqual(
    [45, 135, 225, 315].map((turn) => [{ rotate: `${turn}deg` }])
  );
  expect(outlineCorner(1, 0, SIZE)).toMatchObject({ opacity: 0, left: 572, top: 0 });
  expect(outlineCorner(5, 1, SIZE)).toMatchObject({ opacity: 1, left: 0, top: 60 });
});
