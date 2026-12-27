import type { Inward } from './peel.utils';
import { backFrom, cornerAtRest, flatOf, foldOf, holdCorner, inwardOf, marginOf, openOf, opensFrom, peeledOf } from './peel.utils';

const SHEET = { width: 300, height: 200 };
const POSES = { ...SHEET, reveal: 90, lean: 3, rest: 14 };
const SIDES = [
  { corner: 'bottom-end', rtl: false },
  { corner: 'bottom-end', rtl: true },
  { corner: 'top-end', rtl: false },
  { corner: 'top-end', rtl: true },
] as const;
type Step = { move: number } | { turn: number } | { flip: true };
type Point = [number, number];

/** Where a view's own point, from its middle, lands under a list of transforms, as a view reads it: the last one first. */
const place = (steps: Step[], point: Point): Point =>
  steps.reduceRight<Point>(([x, y], step) => {
    if ('move' in step) return [x, y + step.move];
    if ('flip' in step) return [x, -y];
    return [x * Math.cos(step.turn) - y * Math.sin(step.turn), x * Math.sin(step.turn) + y * Math.cos(step.turn)];
  }, point);

/** The layers as `usePeel` styles them, so what is tested is what is drawn. */
const layersAt = (at: Inward, side: (typeof SIDES)[number]) => {
  const fold = foldOf(at, { ...SHEET, ...side });
  const box = SHEET.height + 2 * marginOf(SHEET);
  const clip: Step[] = [{ turn: fold.angle }, { move: -fold.push }];
  const middle = { x: SHEET.width / 2, y: SHEET.height / 2 };
  const onSheet =
    (steps: Step[]) =>
    (x: number, y: number): Point => {
      const [atX, atY] = place([...clip, ...steps], [x - middle.x, y - middle.y]);
      return [atX + middle.x, atY + middle.y];
    };
  return {
    fold,
    front: onSheet([{ move: fold.push }, { turn: -fold.angle }]),
    flap: onSheet([{ move: box - fold.push }, { turn: fold.angle }, { flip: true }]),
    /** The ends of the clipping box's lower edge, and its upper one. */
    edges: [box / 2, -box / 2].map((y) =>
      [-1, 1].map((end) => {
        const [atX, atY] = place(clip, [(end * (SHEET.width + 2 * marginOf(SHEET))) / 2, y]);
        return [atX + middle.x, atY + middle.y] as Point;
      })
    ),
  };
};
/** How far a point is past the fold, into what is left of the sheet. */
const above = ({ angle, foldX, foldY }: ReturnType<typeof foldOf>, [x, y]: Point) =>
  (x - foldX) * Math.sin(angle) - (y - foldY) * Math.cos(angle);
const near = (point: Point, x: number, y: number) => {
  expect(point[0]).toBeCloseTo(x, 6);
  expect(point[1]).toBeCloseTo(y, 6);
};

it('lies at the end of the sheet, which is the left one from right to left', () => {
  expect(cornerAtRest({ ...SHEET, corner: 'bottom-end', rtl: false })).toEqual({ x: 300, y: 200 });
  expect(cornerAtRest({ ...SHEET, corner: 'top-end', rtl: true })).toEqual({ x: 0, y: 0 });
});

describe.each(SIDES)('the fold at $corner, rtl $rtl', (side) => {
  const { x: restX, y: restY } = cornerAtRest({ ...SHEET, ...side });
  const toward = inwardOf(side);
  const poses: Inward[] = [{ a: 14, b: 14 }, { a: 120, b: 60 }, { a: 0, b: 150 }, { a: 20, b: 200 }, openOf(POSES)];

  it.each(poses)('has the front standing still and the back’s corner under the finger, $a by $b in', (at) => {
    const { fold, front, flap } = layersAt(at, side);
    near([fold.x, fold.y], restX + toward.x * at.a, restY + toward.y * at.b);
    for (const [x, y] of [
      [0, 0],
      [300, 0],
      [40, 170],
    ] as Point[])
      near(front(x, y), x, y);
    near(flap(restX, restY), fold.x, fold.y);
  });

  it.each(poses)('is halfway between the corner and where it lay, with the box’s edge on it, $a by $b in', (at) => {
    const { fold, flap, edges } = layersAt(at, side);
    expect(above(fold, [fold.x, fold.y])).toBeCloseTo(-above(fold, [restX, restY]), 6);
    for (const end of edges[0] as Point[]) expect(above(fold, end)).toBeCloseTo(0, 6);
    // Paper on the fold is where both sides of it are.
    const [x, y] = [(restX + fold.x) / 2, (restY + fold.y) / 2];
    near(flap(x, y), x, y);
  });

  it.each(poses)('has all that is seen in the box, $a by $b in', (at) => {
    const { fold, front, flap, edges } = layersAt(at, side);
    const [[left, right], [far]] = edges as [[Point, Point], [Point]];
    const along: Point = [Math.cos(fold.angle), Math.sin(fold.angle)];
    const reach = above(fold, far);
    const span = [left, right].map(([x, y]) => x * along[0] + y * along[1]);
    const seen = [front, flap].flatMap((layer) => [layer(0, 0), layer(300, 0), layer(0, 200), layer(300, 200)]);
    for (const point of seen.filter((corner) => above(fold, corner) > 0)) {
      expect(above(fold, point)).toBeLessThanOrEqual(reach + 1e-6);
      const across = point[0] * along[0] + point[1] * along[1];
      expect(across).toBeGreaterThanOrEqual(Math.min(...span) - 1e-6);
      expect(across).toBeLessThanOrEqual(Math.max(...span) + 1e-6);
    }
  });
});

describe('a sheet that lies flat', () => {
  it('is all there, unturned, also when the spring goes past it', () => {
    for (const at of [
      { a: 0, b: 0 },
      { a: -4, b: -2 },
    ]) {
      const { fold, front } = layersAt(at, SIDES[0]);
      expect(fold.angle).toBeCloseTo(0);
      expect(above(fold, front(300, 200))).toBeCloseTo(0);
    }
  });
});

describe('holdCorner', () => {
  const hard = (a: number, b: number) => holdCorner({ a, b }, SHEET, 0);

  it('leaves the finger alone where the sheet can fold', () => {
    expect(hard(60, 80)).toEqual({ a: 60, b: 80 });
    expect(hard(0, 390)).toEqual({ a: 0, b: 390 });
  });

  it('doesn’t follow a finger out of the sheet’s corner', () => {
    expect(hard(-40, -10)).toEqual({ a: 0, b: 0 });
    expect(hard(-40, 90)).toEqual({ a: 0, b: 90 });
  });

  it('never tears the opposite edge loose', () => {
    for (const [a, b] of [
      [250, 10],
      [600, 300],
      [10, 900],
      [280, 380],
    ] as Point[]) {
      const at = hard(a, b);
      const fold = foldOf(at, { ...SHEET, ...(SIDES[0] as (typeof SIDES)[number]) });
      expect(above(fold, [300, 0])).toBeGreaterThan(-0.5);
      expect(above(fold, [0, 0])).toBeGreaterThan(-0.5);
    }
  });

  it('gives a little past that', () => {
    const limit = hard(0, 500);
    expect(limit.b).toBeCloseTo(400);
    expect(holdCorner({ a: 0, b: 500 }, SHEET).b).toBeCloseTo(430);
  });
});

describe('where it rests', () => {
  it('shows at least `reveal` when open, and more at the corner', () => {
    const fold = foldOf(openOf(POSES), { ...SHEET, corner: 'bottom-end', rtl: false });
    expect(above(fold, [0, 110])).toBeCloseTo(0, 6);
    expect(above(fold, [300, 110])).toBeLessThan(0);
    expect((Math.abs(fold.angle) * 180) / Math.PI).toBeCloseTo(3);
  });

  it('gives way toward flat by just that much', () => {
    const open = openOf(POSES);
    const back = backFrom(open, flatOf(POSES), 10);
    expect(Math.hypot(back.a - open.a, back.b - open.b)).toBeCloseTo(10);
    expect(back.b).toBeLessThan(open.b);
    expect(backFrom(open, open, 10)).toEqual(open);
  });

  it('never turns anything with no lean', () => {
    const level = { ...POSES, lean: 0 };
    expect(flatOf(level)).toEqual({ a: 0, b: 14 });
    expect(openOf(level)).toEqual({ a: 0, b: 180 });
    expect(foldOf(openOf(level), { ...SHEET, corner: 'bottom-end', rtl: false }).angle).toBeCloseTo(0);
  });

  it('is 0 flat and 1 open, whatever the corner’s rest', () => {
    const [flat, open] = [flatOf(POSES), openOf(POSES)];
    expect(peeledOf(flat, flat, open)).toBe(0);
    expect(peeledOf(open, flat, open)).toBe(1);
    expect(peeledOf({ a: 0, b: 0 }, flat, open)).toBe(0);
    expect(peeledOf({ a: 0, b: 0 }, { a: 0, b: 0 }, { a: 0, b: 0 })).toBe(0);
  });
});

describe('letting go', () => {
  it('goes by how far it is when the finger is slow', () => {
    expect(opensFrom(0.44, 0, 0, false)).toBe(false);
    expect(opensFrom(0.46, -0.1, -0.1, false)).toBe(true);
  });

  it('goes the way of a flick, from anywhere', () => {
    expect(opensFrom(0.1, 0.5, 0.5, false)).toBe(true);
    expect(opensFrom(0.9, -0.5, -0.5, false)).toBe(false);
    expect(opensFrom(0.1, 2, 0.1, true)).toBe(false);
  });
});
