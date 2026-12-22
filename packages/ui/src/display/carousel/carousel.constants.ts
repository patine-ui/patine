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
  indicator: { dot: 8, slot: 16, activeWidth: 20, activeColor: 'primary', inactiveColor: 'border' },
  arrow: { size: 40, fill: 'background', radius: 'full' },
};
