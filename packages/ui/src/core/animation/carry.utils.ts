import { SOFT } from './animation.constants';
import type { RowLayout } from './carry.types';

/** What a carried row does, in points: see `useCarry`. */
export const CARRY = {
  /** It rises this much, and draws in this much so the space under it shows */
  rise: 3,
  narrow: 4,
  /** Its far end trails by up to this much, at `fast` points a second */
  lag: 11,
  fast: 900,
  /** Speed draws it out by up to this much */
  stretch: 3,
  /** A neighbour it leans on gives up to this much */
  lean: 6,
  /** This near its place, it has landed */
  touch: 1.5,
  /** It flattens this much as it lands */
  thud: 4,
  /** Points per ms it knocks its new neighbours away with, and flattens with, in shares of `thud` */
  knock: 0.07,
  squash: 0.026,
  /** The most of a hand's speed it keeps, in points per ms */
  throw: 1.5,
} as const;

/** Scrolling near an edge: how near it starts, in points, and its top speed in points a frame. */
export const AUTO_SCROLL = { edge: 64, speed: 14 } as const;

const clamp01 = (value: number) => {
  'worklet';
  return Math.min(1, Math.max(0, value));
};

/** Rows one under the other. Their heights are all a list has to know: a browser doesn't say when a row has only moved. */
export const stackRows = (heights: readonly number[], start: number, gap: number): RowLayout[] => {
  let y = start;
  return heights.map((height) => {
    const row = { y, height };
    y += height + gap;
    return row;
  });
};

/** The row at `y`, or -1. */
export const rowAt = (layouts: readonly RowLayout[], y: number) => layouts.findIndex((row) => y >= row.y && y < row.y + row.height);

/** Where the carried row would land: a neighbour gives way once the edge coming at it passes its middle. */
export const dropIndex = (layouts: readonly RowLayout[], from: number, offset: number) => {
  'worklet';
  const row = layouts[from];
  if (!row) return from;
  const top = row.y + offset;
  const bottom = top + row.height;
  let index = 0;
  for (let i = 0; i < layouts.length; i++) {
    const other = layouts[i] as RowLayout;
    if (i !== from && other.y + other.height / 2 < (i < from ? top : bottom)) index++;
  }
  return index;
};

/** How far a row moves to make way: the carried row's height and the gap after it. */
export const shiftFor = (layouts: readonly RowLayout[], index: number, from: number, to: number) => {
  'worklet';
  const row = layouts[from];
  if (!row || index === from) return 0;
  const next = layouts[from + 1];
  const before = layouts[from - 1];
  const span = next ? next.y - row.y : before ? row.y - before.y - before.height + row.height : row.height;
  if (from < to && index > from && index <= to) return -span;
  if (to < from && index >= to && index < from) return span;
  return 0;
};

/** Where the carried row comes to rest, from its own place, when it lands at `to`. */
export const settleOffset = (layouts: readonly RowLayout[], from: number, to: number) => {
  'worklet';
  const row = layouts[from];
  const target = layouts[to];
  if (!row || !target || from === to) return 0;
  return to > from ? target.y + target.height - (row.y + row.height) : target.y - row.y;
};

/** The place a row takes while `from` is on its way to `to`. */
export const placeOf = (index: number, from: number, to: number) => {
  'worklet';
  if (from < 0) return index;
  if (index === from) return to;
  return index - (index > from ? 1 : 0) + (index - (index > from ? 1 : 0) >= to ? 1 : 0);
};

/**
 * How hard the carried row leans on this one, 0 to 1 at half of it covered, and from which side: 1 from above, -1 from below. Only
 * the two beside the space feel it.
 */
export const leanOn = (layouts: readonly RowLayout[], index: number, from: number, to: number, offset: number) => {
  'worklet';
  const row = layouts[index];
  const carried = layouts[from];
  const side = placeOf(index, from, to) - to;
  if (!row || !carried || index === from || Math.abs(side) !== 1) return 0;
  const top = row.y + shiftFor(layouts, index, from, to);
  const held = carried.y + offset;
  const deep = side > 0 ? held + carried.height - top : top + row.height - held;
  return side * clamp01(deep / (row.height / 2));
};

/** Whether the line under a row shows: only between two rows at rest. `loose` are the places of the rows that aren't. */
export const showsLine = (index: number, count: number, from: number, to: number, loose: readonly number[]) => {
  'worklet';
  const place = placeOf(index, from, to);
  if (place >= count - 1 || (from >= 0 && (place === to || place + 1 === to))) return false;
  return !loose.includes(place) && !loose.includes(place + 1);
};

/** How far the end that isn't held trails, in points. `lever` is where it's held: -1 its left end, 1 its right, whatever the direction. */
export const tiltOf = (speed: number, lever: number) => {
  'worklet';
  return Math.min(1, Math.max(-1, speed / CARRY.fast)) * lever * CARRY.lag;
};

/** Points per frame to scroll while the finger is within `edge` of the top or bottom: faster the closer it gets. */
export const autoScrollSpeed = (y: number, viewport: number, edge: number, max: number) => {
  'worklet';
  if (viewport <= 0) return 0;
  const zone = Math.min(edge, viewport / 3);
  if (y < zone) return -max * Math.min(1, (zone - y) / zone);
  if (y > viewport - zone) return max * Math.min(1, (y - (viewport - zone)) / zone);
  return 0;
};

/**
 * Scales and turns a row about a point of it, `x` and `y` from 0 to 1. Written out as moves: a browser and a phone don't agree on an
 * animated `transformOrigin`.
 */
export const about = (
  { x, y, width, height }: { x: number; y: number; width: number; height: number },
  {
    moveX = 0,
    moveY = 0,
    turn = 0,
    wider = 0,
    taller = 0,
  }: { moveX?: number; moveY?: number; turn?: number; wider?: number; taller?: number }
) => {
  'worklet';
  const atX = (x - 0.5) * width;
  const atY = (y - 0.5) * height;
  return [
    { translateX: moveX + atX },
    { translateY: moveY + atY },
    { rotate: `${turn}rad` },
    { scaleX: 1 + wider / Math.max(1, width) },
    { scaleY: 1 + taller / Math.max(1, height) },
    { translateX: -atX },
    { translateY: -atY },
  ];
};

/** What a press takes off a row, for `about`: `held` from 0 to 1. */
export const dentOf = (held: number) => {
  'worklet';
  return {
    wider: -held * SOFT.giveX,
    taller: -held * SOFT.giveY,
  };
};
