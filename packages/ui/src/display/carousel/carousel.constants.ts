import type { CarouselLook } from './carousel.types';

export const ORIENTATION = {
  horizontal: 'horizontal',
  vertical: 'vertical',
} as const;

export const CAROUSEL_ALIGN = {
  center: 'center',
  start: 'start',
} as const;

/** `autoplay={true}`: a slide every 4 seconds. */
export const AUTOPLAY_MS = 4000;

/** A scroll that stops sending events for this long has come to rest (the web has no momentum-end event). */
export const SETTLE_MS = 120;

/** A primary pill sliding over soft dots, and round outlined arrows over the edges. */
export const CAROUSEL_LOOK: CarouselLook = {
  indicator: { dot: 8, slot: 16, activeWidth: 16, activeColor: 'primary', inactiveColor: 'border' },
  arrow: { size: 44, fill: 'background', radius: 'full', shadow: 'sm' },
  lean: 6,
};

/** A dot swells under a mouse, since a tint would draw the box around it. */
export const DOT_FEEL = { rise: 0, lift: 0.3, give: 0.15 } as const;

/** Faster than this, in points per ms, a slide let go of goes on to the next one, however far it was dragged. */
export const FLING_SPEED = 0.3;

/** Outer loop copies are only there to scroll into: screen readers skip them. */
export const HIDDEN_COPY = { 'aria-hidden': true };
