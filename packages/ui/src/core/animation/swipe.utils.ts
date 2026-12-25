import type { SwipeWay } from './swipe.types';

/** A swiped row, in points: see `useSwipeRow`. */
export const SWIPE = {
  slop: 6,
  /** A finger that lands this near the screen's start edge is going back, and is the navigator's */
  back: 24,
  /** The row draws back this much from the side the mouse is nearer, and this much with the mouse on its edge */
  lean: 11,
  near: 16,
  /** Between the row and its first action */
  gap: 4,
  /** What a side with nothing in it gives, at most, and per point of pull */
  give: 8,
  resist: 0.12,
  /** A swipe past this share of the row runs the outermost action, with `full` */
  full: 0.6,
  /** A flick at least this fast, in points per ms, opens or closes whatever the distance */
  flick: 0.3,
  /** The most of a hand's speed it keeps */
  throw: 1.5,
  /** The middle of the armed action, from the row's edge */
  armed: 46,
} as const;

const clamp01 = (value: number) => {
  'worklet';
  return Math.min(1, Math.max(0, value));
};

/** Whether a finger that lands `x` points from the left of a screen `width` wide starts a swipe back. */
export const isGoingBack = (x: number, width: number, rtl: boolean) => {
  'worklet';
  return (rtl ? width - x : x) < SWIPE.back;
};

/** Where the row is drawn for a pull of `x`: with the hand, or barely at all on a side with nothing in it. */
export const drawSwipe = (x: number, left: number, right: number) => {
  'worklet';
  if ((x > 0 ? left : right) > 0) return x;
  return Math.sign(x) * Math.min(SWIPE.give, Math.abs(x) * SWIPE.resist);
};

/** Whether the row is far enough out for letting go to run the outermost action. */
export const isArmed = (x: number, width: number, full: boolean, left: number, right: number) => {
  'worklet';
  return full && width > 0 && (x > 0 ? left : right) > 0 && Math.abs(x) > width * SWIPE.full;
};

/** The side a row let go at `x` opens, or 0. `open` is how far each side reaches. */
export const restOf = (x: number, speed: number, left: number, right: number): SwipeWay | 0 => {
  'worklet';
  const way = x > 0 ? 1 : -1;
  const reach = x > 0 ? left : right;
  if (x === 0 || reach === 0) return 0;
  const along = speed * way;
  return (Math.abs(x) > reach / 2 && along > -SWIPE.flick) || along > SWIPE.flick ? way : 0;
};

/**
 * One action of `count`, 0 the outermost, as a sheet as wide as the row: where it goes, and where its label does inside it. They share
 * the `pulled` points equally; armed, the outermost takes them all and its label runs to the edge, where the finger is.
 */
export const sheetOf = (index: number, count: number, pulled: number, arm: number, width: number, way: SwipeWay) => {
  'worklet';
  const edge = (i: number) => {
    if (i < 0) return 0;
    const share = (pulled * (i + 1)) / count;
    return share + (pulled - share) * arm;
  };
  const inner = edge(index);
  const outer = edge(index - 1);
  const middle = (inner + outer) / 2 - SWIPE.gap / 2;
  const centre = index ? middle : middle + (inner - SWIPE.armed - middle) * Math.min(1.1, Math.max(0, arm));
  const slice = inner - outer;
  return {
    x: way * (inner - SWIPE.gap - width),
    label: way > 0 ? centre - inner + SWIPE.gap + width : inner - centre - SWIPE.gap,
    scale: (0.5 + 0.5 * clamp01((slice - 24) / 40)) * (index ? 1 : 1 + 0.12 * Math.max(0, Math.min(1.2, arm))),
    ink: clamp01((slice - 24) / 36) * (index ? 1 - clamp01(arm) : 1),
    shown: clamp01((pulled - SWIPE.near) / 20),
  };
};
