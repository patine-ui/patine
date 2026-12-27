import type { FanLayout } from './fan.types';

export const FAN = {
  spread: 78,
  step: 22,
  start: -12,
  pullAt: 48,
  resist: 0.45,
  /** Points of finger from shut to fanned */
  way: 120,
  /** Faster than this, in points per ms, the way it was going decides */
  flick: 0.4,
  /** How much of the finger is left past either end */
  past: 0.15,
  /** Milliseconds between two items when it opens by itself */
  stagger: 24,
  slop: 6,
  /** How long one that was let go takes to fade, in ms */
  goneMs: 160,
  /** With reduce motion the items stand in a row, this far apart shut and fanned */
  row: { shut: 4, open: 44 },
} as const;

type Place = Pick<FanLayout, 'start' | 'step' | 'hangs' | 'sign' | 'still'>;

/** Degrees between two of `count` items: `step`, or less where so many would pass `spread`. */
export const fanStep = (count: number, spread: number, step: number) => {
  'worklet';
  return count > 1 ? Math.min(step, spread / (count - 1)) : 0;
};

/** The way an item of an open fan points, in radians clockwise from up, as it is on the screen. */
export const fanAngle = (index: number, { start, step, hangs, sign, still }: Place) => {
  'worklet';
  return still ? 0 : (sign * (start + index * step + (hangs?.[index] ?? 0)) * Math.PI) / 180;
};

/**
 * Which item of an open fan is under a point, measured from the pivot: the last whose leading edge the point is past, since each lies
 * over the one before it.
 */
export const fanHit = (x: number, y: number, layout: Place & Pick<FanLayout, 'count' | 'edge'>) => {
  'worklet';
  const { count, edge, sign, still } = layout;
  for (let index = count - 1; index > 0; index--) {
    const angle = fanAngle(index, layout);
    const across = sign * (x * Math.cos(angle) + y * Math.sin(angle)) - (still ? index * FAN.row.open : 0);
    if (across >= -edge) return index;
  }
  return 0;
};

/** Whether a drag goes out along an item more than across it: that pulls it, and any other fans. */
export const isPull = (dx: number, dy: number, angle: number) => {
  'worklet';
  const along = dx * Math.sin(angle) - dy * Math.cos(angle);
  return along > 0 && along >= Math.abs(dx * Math.cos(angle) + dy * Math.sin(angle));
};

/** Where a finger has it, giving a little past either end. */
export const fanUnder = (open: number) => {
  'worklet';
  const inside = Math.min(1, Math.max(0, open));
  return inside + (open - inside) * FAN.past;
};

/** Whether it goes on to open once let go, at `speed` points per ms toward open. */
export const fanLands = (open: number, speed: number) => {
  'worklet';
  return Math.abs(speed) > FAN.flick ? speed > 0 : open > 0.5;
};

/** How far open a fan is with `degrees` between its first and its last. */
export const fanShare = (degrees: number, { count, step }: Pick<FanLayout, 'count' | 'step'>) =>
  count > 1 && step > 0 ? Math.min(1, degrees / (step * (count - 1))) : 0;
