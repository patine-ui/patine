import type { WheelSwipe } from './animation.types';

/** A trackpad says nothing this long only between swipes, in ms. */
const QUIET_MS = 120;
/** A swipe has died down once it goes under this share of its fastest, and a jump this many times over what it was is another. */
const DYING = 0.5;
const AGAIN = 2;
/** Less than this is a hand that isn't quite still, in pixels. */
const LEAST = 10;

/**
 * Whether a wheel event of `by` pixels at `time` begins a swipe, or belongs to `last`: a trackpad goes on sending the glide of
 * one swipe long after the fingers left, and a second swipe may come in the middle of it.
 */
export const isNewSwipe = (last: WheelSwipe | null, by: number, time: number) => {
  if (!last || time - last.time > QUIET_MS) return true;
  return last.by < last.peak * DYING && by > LEAST && by > last.by * AGAIN;
};

/** What is known of a swipe once it has gone on by `by`. */
export const goOn = (last: WheelSwipe | null, by: number, time: number): WheelSwipe => ({
  time,
  by,
  peak: isNewSwipe(last, by, time) ? by : Math.max(last?.peak ?? 0, by),
});
