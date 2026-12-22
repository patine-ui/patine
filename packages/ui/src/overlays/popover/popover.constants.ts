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
/** The panel slides this far in from its trigger as it fades in, unless motion is reduced. */
export const SLIDE_DISTANCE = 4;

/** Which way the panel slides in from: away from the trigger, towards where it settles. */
export const SIDE_SHIFT: Record<PopoverSide, { axis: 'translateX' | 'translateY'; from: number }> = {
  top: { axis: 'translateY', from: SLIDE_DISTANCE },
  bottom: { axis: 'translateY', from: -SLIDE_DISTANCE },
  left: { axis: 'translateX', from: SLIDE_DISTANCE },
  right: { axis: 'translateX', from: -SLIDE_DISTANCE },
};

/** A bordered card that floats beside its trigger. */
export const POPOVER_LOOK: PopoverLook = { width: 288, padding: 16, radius: 'md', sideOffset: 6 };
