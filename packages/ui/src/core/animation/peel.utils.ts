import type { PeelOptions } from './peel.types';

/**
 * A point on the sheet, measured from the corner that lifts: `a` across and `b` along the side, both into the sheet. The math
 * knows one corner this way, and `rtl` and `corner` only matter when it's put on the screen.
 */
export interface Inward {
  a: number;
  b: number;
}

type Size = Pick<PeelOptions, 'width' | 'height'>;
type Side = Pick<PeelOptions, 'corner' | 'rtl'>;

/** How much of the finger the sheet gives once it can't fold further. */
const GIVE = 0.3;
/** Let go past this share of the way and it opens. */
export const OPEN_AT = 0.45;
/** A flick faster than this decides by itself, in points per ms. */
const FLICK = 0.6;

/** Which way is into the sheet, on the screen. */
export const inwardOf = ({ corner, rtl }: Side) => {
  'worklet';
  return {
    x: rtl ? 1 : -1,
    y: corner === 'top-end' ? 1 : -1,
  };
};

/** Where the corner lies while the sheet is flat, from the sheet's top left. */
export const cornerAtRest = ({ width, height, corner, rtl }: Size & Side) => {
  'worklet';
  return {
    x: rtl ? 0 : width,
    y: corner === 'top-end' ? 0 : height,
  };
};

/**
 * Where the corner may be. Paper doesn't stretch, so it stays as far from the two corners of the opposite edge as it was: a fold that
 * would tear that edge loose gives `GIVE` of the finger instead. The corner beside it may lift, or a level fold couldn't be.
 */
export const holdCorner = (raw: Inward, { width, height }: Size, given?: number): Inward => {
  'worklet';
  const give = given ?? GIVE;
  const wantedA = Math.max(0, raw.a);
  const wantedB = Math.max(0, raw.b);
  const far = Math.hypot(width, height);
  let a = wantedA;
  let b = wantedB;
  // Two circles: the second can push it out of the first by a little, which another round takes care of.
  for (let round = 0; round < 3; round++) {
    const near = Math.hypot(a, b - height);
    if (near > height) {
      a = (a * height) / near;
      b = height + ((b - height) * height) / near;
    }
    const across = Math.hypot(a - width, b - height);
    if (across > far) {
      a = width + ((a - width) * far) / across;
      b = height + ((b - height) * far) / across;
    }
  }
  return {
    a: a + (wantedA - a) * give,
    b: b + (wantedB - b) * give,
  };
};

/** Where the corner rests while the sheet is flat: turned up by `rest`, or straight up when the fold stays level. */
export const flatOf = ({ lean, rest }: Required<Pick<PeelOptions, 'lean' | 'rest'>>): Inward => ({
  a: lean === 0 ? 0 : rest,
  b: rest,
});

/** Where the corner rests while it is open: the fold is `reveal` up at its low end, and leans up toward the corner. */
export const openOf = ({ width, height, reveal, lean }: Size & Required<Pick<PeelOptions, 'reveal' | 'lean'>>) => {
  const turn = (lean * Math.PI) / 180;
  const far = width * Math.sin(turn) + reveal * Math.cos(turn);
  return holdCorner({ a: 2 * far * Math.sin(turn), b: 2 * far * Math.cos(turn) }, { width, height }, 0);
};

/** An open corner taken `points` back toward where it lies flat. */
export const backFrom = (open: Inward, flat: Inward, points: number): Inward => {
  'worklet';
  const far = Math.hypot(open.a - flat.a, open.b - flat.b);
  const part = far > 0 ? Math.min(1, points / far) : 0;
  return {
    a: open.a + (flat.a - open.a) * part,
    b: open.b + (flat.b - open.b) * part,
  };
};

/** How far it is peeled, 0 where it rests flat and 1 where it rests open. */
export const peeledOf = ({ a, b }: Inward, flat: Inward, open: Inward) => {
  'worklet';
  const from = Math.hypot(flat.a, flat.b);
  const whole = Math.hypot(open.a, open.b) - from;
  return whole > 0 ? Math.min(1, Math.max(0, (Math.hypot(a, b) - from) / whole)) : 0;
};

/** Whether it goes on to open: a flick along the diagonal decides, or else how far it is. Speeds are inward, in points per ms. */
export const opensFrom = (peeled: number, speedA: number, speedB: number, level: boolean) => {
  'worklet';
  const speed = level ? speedB : (speedA + speedB) * Math.SQRT1_2;
  if (Math.abs(speed) > FLICK) return speed > 0;
  return peeled > OPEN_AT;
};

/** How far the clipping box goes past the sheet on every side: turned any way, it still holds the sheet and its folded part. */
export const marginOf = ({ width, height }: Size) => {
  'worklet';
  return Math.ceil((Math.hypot(width, height) - Math.min(width, height)) / 2);
};

/**
 * The fold for a corner that is at `at`: the line halfway between there and where it lay, square to the way it went. The clipping box
 * is turned to it and pushed along until its lower edge is on it; `push` is how far, from the middle of the sheet.
 */
export const foldOf = (at: Inward, sheet: Size & Side) => {
  'worklet';
  const { width, height } = sheet;
  // A spring closing the sheet goes a little past flat, where there's no fold.
  const a = Math.max(0, at.a);
  const b = Math.max(0, at.b);
  const far = Math.hypot(a, b);
  const across = far > 0 ? a / far : 0;
  const along = far > 0 ? b / far : 1;
  const toward = inwardOf(sheet);
  const corner = cornerAtRest(sheet);
  return {
    x: corner.x + toward.x * a,
    y: corner.y + toward.y * b,
    foldX: corner.x + (toward.x * a) / 2,
    foldY: corner.y + (toward.y * b) / 2,
    angle: Math.atan2(toward.x * across, -toward.y * along),
    push: height / 2 + marginOf(sheet) - ((width / 2) * across + (height / 2) * along - far / 2),
  };
};
