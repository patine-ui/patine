import type { SliderLook } from './slider.types';

/** When the value bubble shows over a thumb. */
export const SLIDER_VALUE_LABEL = {
  never: 'never',
  /** While the thumb is dragged */
  drag: 'drag',
  always: 'always',
} as const;

export const SLIDER_LOOK: SliderLook = {
  thumbWidth: 22,
  thumbHeight: 22,
  trackHeight: 6,
  inactiveTrack: 'fill',
  markSize: 2,
};

/** How far a finger goes along the track before it's a drag; up or down past twice that, the page scrolls instead. */
export const SLIDER_SLOP = 4;
/** How much a thumb grows under a mouse and while held, as a share of its size. */
export const THUMB_GROW = { hover: 0.08, held: 0.2 } as const;

export const DEFAULT_SLIDER_MIN = 0;
export const DEFAULT_SLIDER_MAX = 100;
export const DEFAULT_SLIDER_STEP = 1;
/** A continuous slider (`step` 0) moves this fraction of its range per arrow key or screen-reader step. */
export const CONTINUOUS_STEP_FRACTION = 0.01;
/** Page Up and Page Down move this fraction of the range. */
export const PAGE_FRACTION = 0.1;
/** A continuous value is shown with this many decimals. */
export const CONTINUOUS_DECIMALS = 2;
/** Step marks closer than this many px would run together, so they're left out. */
export const MIN_MARK_SPACING = 8;
export const SLIDER_DISABLED_OPACITY = 0.38;
/** The value bubble's box, centered over the thumb; the bubble inside is as wide as its text. */
export const VALUE_LABEL_BOX_WIDTH = 120;
export const VALUE_LABEL_GAP = 4;
/** Room kept above the track for a bubble that always shows. */
export const VALUE_LABEL_SPACE = 32;
/** A mark's label box, centered under its mark; the text inside is as wide as it needs. */
export const MARK_LABEL_BOX_WIDTH = 80;
/** Pulls the mark labels up into the touch area's empty space under the track. */
export const MARK_LABEL_OFFSET = -10;
