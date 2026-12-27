import {
  about,
  autoScrollSpeed,
  CARRY,
  dropIndex,
  leanOn,
  placeOf,
  rowAt,
  settleOffset,
  shiftFor,
  showsLine,
  stackRows,
  tiltOf,
} from './carry.utils';

// A short, a tall and a short row, 4 points in and 10 apart.
const ROWS = stackRows([50, 100, 50], 4, 10);

it('stacks rows of any height, and finds the one at a point', () => {
  expect(ROWS.map(({ y }) => y)).toEqual([4, 64, 174]);
  expect(rowAt(ROWS, 70)).toBe(1);
  expect(rowAt(ROWS, 58)).toBe(-1);
});

describe('dropIndex', () => {
  it('passes a neighbour once half of that neighbour is covered, tall or short', () => {
    expect(dropIndex(ROWS, 0, 59)).toBe(0);
    expect(dropIndex(ROWS, 0, 61)).toBe(1);
    expect(dropIndex(ROWS, 1, 34)).toBe(1);
    expect(dropIndex(ROWS, 1, 36)).toBe(2);
    expect(dropIndex(ROWS, 2, -61)).toBe(1);
  });
  it('stays put without a layout', () => expect(dropIndex([], 2, 500)).toBe(2));
});

describe('making way', () => {
  it('moves the rows it passed by its own height and gap', () => {
    expect([0, 1, 2].map((i) => shiftFor(ROWS, i, 0, 2))).toEqual([0, -60, -60]);
    expect([0, 1, 2].map((i) => shiftFor(ROWS, i, 2, 0))).toEqual([60, 60, 0]);
  });
  it('lands where the others leave room', () => {
    expect(settleOffset(ROWS, 0, 2)).toBe(170);
    expect(settleOffset(ROWS, 2, 0)).toBe(-170);
    expect(settleOffset(ROWS, 1, 1)).toBe(0);
  });
  it('knows the place each row takes meanwhile', () => {
    expect([0, 1, 2, 3].map((i) => placeOf(i, 0, 2))).toEqual([2, 0, 1, 3]);
    expect([0, 1, 2, 3].map((i) => placeOf(i, 3, 1))).toEqual([0, 2, 3, 1]);
    expect(placeOf(2, -1, -1)).toBe(2);
  });
});

describe('leanOn', () => {
  it('grows with the overlap, to half of the neighbour’s own height, on the side it comes from', () => {
    expect(leanOn(ROWS, 1, 0, 0, 0)).toBe(0);
    expect(leanOn(ROWS, 1, 0, 0, 35)).toBeCloseTo(0.5);
    expect(leanOn(ROWS, 1, 2, 2, -35)).toBeCloseTo(-0.5);
    expect(leanOn(ROWS, 1, 2, 2, -300)).toBe(-1);
  });
  it('is only felt beside the space', () => expect(leanOn(ROWS, 2, 0, 0, 300)).toBe(0));
});

describe('showsLine', () => {
  const lines = (from: number, to: number, loose: number[] = []) => [0, 1, 2, 3].map((i) => showsLine(i, 4, from, to, loose));
  it('draws one between two rows at rest, and none after the last', () => expect(lines(-1, -1)).toEqual([true, true, true, false]));
  it('draws none beside a loose row', () => expect(lines(-1, -1, [2])).toEqual([true, false, false, false]));
  it('draws none beside the space, wherever it is', () => {
    expect(lines(0, 0)).toEqual([false, true, true, false]);
    expect(lines(0, 3)).toEqual([false, true, true, false]);
  });
});

describe('tiltOf', () => {
  it('trails the end that isn’t held: held at the left going down, the right end is up', () => {
    expect(tiltOf(450, -1)).toBeCloseTo(-CARRY.lag / 2);
    expect(tiltOf(450, 1)).toBeCloseTo(CARRY.lag / 2);
    expect(tiltOf(-450, -1)).toBeCloseTo(CARRY.lag / 2);
  });
  it('stops at the most, and is nothing held in the middle', () => {
    expect(tiltOf(9000, 1)).toBe(CARRY.lag);
    expect(tiltOf(9000, 0)).toBeCloseTo(0);
  });
});

it('scrolls faster the nearer the edge, and not in between', () => {
  expect(autoScrollSpeed(300, 600, 64, 14)).toBe(0);
  expect(autoScrollSpeed(32, 600, 64, 14)).toBe(-7);
  expect(autoScrollSpeed(600, 600, 64, 14)).toBe(14);
  expect(autoScrollSpeed(10, 0, 64, 14)).toBe(0);
});

it('scales about the point that’s held, by points and not by a share', () => {
  const moves = about({ x: 1, y: 0.5, width: 200, height: 50 }, { wider: -10, taller: -5 });
  expect(moves).toContainEqual({ scaleX: 0.95 });
  expect(moves).toContainEqual({ scaleY: 0.9 });
  expect(moves[0]).toEqual({ translateX: 100 });
  expect(moves[moves.length - 2]).toEqual({ translateX: -100 });
});
