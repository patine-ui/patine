import { cancelAnimation, Easing, type SharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { REJOIN_MS, STANDARD_CURVE } from './animation.constants';
import type { SpringShape } from './animation.types';
import { orbitHead, orbitLength } from './orbit.utils';

/** This little past a whole turn is on it, in turns. */
const WHOLE_TURN_SLACK = 1e-3;

/**
 * One stroke of ink on an orbit or along a track. While it follows, the shared clock says where it is, and `head` and `len` are
 * how far it still is from that; on its own, they are where it is.
 */
export interface Ink {
  clock: SharedValue<number>;
  /** 1 while it follows the clock */
  follow: SharedValue<number>;
  /** Where its front is, in turns or in tracks */
  head: SharedValue<number>;
  /** How long it is, in the same */
  len: SharedValue<number>;
  /** 0 to 1: how much of its trail has paid out */
  wind: SharedValue<number>;
  /** How far one lap takes it: 1 round an orbit, a little more along a track, to leave past its end */
  reach: number;
}

export const inkHead = ({ clock, follow, head, reach }: Ink) => {
  'worklet';
  return head.get() + (follow.get() ? reach * orbitHead(clock.get()) : 0);
};

export const inkLength = ({ clock, follow, len, wind }: Ink) => {
  'worklet';
  return Math.max(0, len.get() + (follow.get() ? wind.get() * orbitLength(clock.get()) : 0));
};

/** Every value of a stroke, for a style's dependency list. */
export const inkDeps = ({ clock, follow, head, len, wind }: Ink) => [clock, follow, head, len, wind];

/** Lets go of the clock where it is. Whatever it was doing stops there. */
export const holdInk = (ink: Ink) => {
  'worklet';
  const at = inkHead(ink);
  const long = inkLength(ink);
  cancelAnimation(ink.wind);
  ink.follow.set(0);
  ink.head.set(at);
  ink.len.set(long);
};

/** Follows the clock: from a dot when it's `fresh`, else from wherever it stands. */
export const followInk = (ink: Ink, heavy: SpringShape, fresh: boolean) => {
  'worklet';
  if (fresh) {
    ink.follow.set(1);
    ink.head.set(0);
    ink.len.set(0);
    ink.wind.set(0);
  }
  if (!ink.follow.get()) {
    const ahead = inkHead(ink) - ink.reach * orbitHead(ink.clock.get());
    const longer = inkLength(ink) - orbitLength(ink.clock.get());
    ink.follow.set(1);
    ink.wind.set(1);
    // Round an orbit it only ever catches up forward.
    ink.head.set(ink.reach === 1 ? ahead - Math.ceil(ahead) : ahead);
    ink.len.set(longer);
    const easing = Easing.bezier(...STANDARD_CURVE);
    ink.head.set(withTiming(0, { duration: REJOIN_MS, easing }));
    ink.len.set(withTiming(0, { duration: REJOIN_MS, easing }));
  }
  ink.wind.set(withSpring(1, heavy));
};

/** Where the start is: the track's own, or round an orbit the next whole turn on, so its back never goes back for it. */
const startOf = (ink: Ink) => {
  'worklet';
  return ink.reach === 1 ? Math.ceil(inkHead(ink) - inkLength(ink) - WHOLE_TURN_SLACK) : 0;
};

/** Measures `at` from the start, at once. */
export const placeInk = (ink: Ink, at: number) => {
  'worklet';
  holdInk(ink);
  ink.head.set(startOf(ink) + at);
  ink.len.set(at);
};

/** Stretches from the start to `at`, and never past it. The front and the length go together, so once the back has landed it stays. */
export const measureInk = (ink: Ink, at: number, spring: SpringShape) => {
  'worklet';
  // On its own it keeps the speed it has.
  if (ink.follow.get()) holdInk(ink);
  const shape = { ...spring, overshootClamping: true };
  ink.head.set(withSpring(startOf(ink) + at, shape));
  ink.len.set(withSpring(at, shape));
};

/** `withTiming` after `delay` ms, on the UI thread. */
export const easeAfter = (delay: number, target: number, duration: number, curve: readonly [number, number, number, number]) => {
  'worklet';
  const move = withTiming(target, { duration, easing: Easing.bezier(...curve) });
  return delay > 0 ? withDelay(delay, move) : move;
};
