import { SWIPE } from '@/core/core.constants';

export const isHorizontalSwipe = (dx: number, dy: number) =>
  Math.abs(dx) > SWIPE.activateDistance && Math.abs(dx) > Math.abs(dy) * SWIPE.directionRatio;

export const isVerticalSwipe = (dx: number, dy: number) => isHorizontalSwipe(dy, dx);

/** Page delta for a released swipe: swiping left goes forward, mirrored in RTL; 0 when too short and slow. */
export const getSwipeDelta = (dx: number, vx: number, rtl: boolean) => {
  if (dx * vx < 0 && Math.abs(vx) > SWIPE.backVelocity) return 0;
  if (Math.abs(dx) <= SWIPE.minDistance && Math.abs(vx) <= SWIPE.minVelocity) return 0;
  const delta = dx < 0 ? 1 : -1;
  return rtl ? -delta : delta;
};

/** How far a pull of `dx` gets against a spring that gives `limit` at most: with the finger at first, then less and less. */
export const resist = (dx: number, limit: number) => (dx * limit) / (Math.abs(dx) + limit);
