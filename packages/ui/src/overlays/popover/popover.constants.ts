import type { PopoverLook, PopoverSide } from './popover.types';

export const POPOVER_SIDE = {
  top: 'top',
  bottom: 'bottom',
  left: 'left',
  right: 'right',
} as const;

export const POPOVER_ALIGN = {
  start: 'start',
  center: 'center',
  end: 'end',
} as const;

export const POPOVER_PRESENTATION = {
  popover: 'popover',
  sheet: 'sheet',
} as const;

export const OPPOSITE_SIDE: Record<PopoverSide, PopoverSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/** Space kept between the panel and the window edge. */
export const EDGE_MARGIN = 8;
/** How far the arrow sticks out of the panel; it's twice as wide. */
export const ARROW_SIZE = 8;
/** The side of the turned square the arrow is drawn from: its half-diagonal is `ARROW_SIZE`. */
export const ARROW_SIDE = ARROW_SIZE * Math.SQRT2;
/** Room around the arrow for the panel's shadow, which the arrow repeats. */
export const ARROW_SHADOW_ROOM = 16;
/** The arrow stays this far from the panel's corners, clear of the rounding. */
export const ARROW_INSET = 16;
/** How far from its place the panel comes, out of its trigger. */
const ARRIVE_FROM = 6;
/** The size it grows from, out of the point facing the trigger. */
const ARRIVE_SCALE = 0.94;

/** Where the panel arrives from on each side: out of the trigger, towards where it settles. */
export const PANEL_FROM: Record<PopoverSide, { x?: number; y?: number; scaleFrom: number }> = {
  top: { y: ARRIVE_FROM, scaleFrom: ARRIVE_SCALE },
  bottom: { y: -ARRIVE_FROM, scaleFrom: ARRIVE_SCALE },
  left: { x: ARRIVE_FROM, scaleFrom: ARRIVE_SCALE },
  right: { x: -ARRIVE_FROM, scaleFrom: ARRIVE_SCALE },
};

/** A bordered card that floats beside its trigger. */
export const POPOVER_LOOK: PopoverLook = { width: 288, padding: 16, radius: 'md', sideOffset: 6 };
