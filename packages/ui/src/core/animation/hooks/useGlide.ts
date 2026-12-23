import { useCallback, useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';

/** How much a marker gives while a finger has it. */
const HELD_GIVE = 0.04;

export interface GlideOptions {
  spring: SpringShape;
  /** The edge left behind takes this one, so the marker stretches on its way and gathers itself as it lands. Default: `spring` */
  trail?: SpringShape;
  /** The style keys its place and its length go to: a column's `top` and `height`, a row's `left` and `width` */
  keys: { place: 'left' | 'end' | 'top'; length: 'width' | 'height' };
  /** How far it reaches toward an item under a mouse, in points */
  reach: number;
}

/**
 * The marker that slides between the items of a row or a column: it jumps into place the first time, springs to each new item
 * from wherever it is with its front edge leading, and reaches toward the item a press would send it to.
 */
export const useGlide = ({ spring, trail = spring, keys: { place, length }, reach }: GlideOptions) => {
  const start = useSharedValue(0);
  const end = useSharedValue(0);
  const pull = useSharedValue(0);
  const held = useSharedValue(0);
  const amount = useReducedMotion() ? 0 : reach;

  const style = useAnimatedStyle(
    () => {
      const toward = pull.get() * amount;
      return {
        [place]: start.get() + Math.min(0, toward),
        [length]: Math.max(0, end.get() - start.get()) + Math.abs(toward),
        transform: [{ scale: 1 - HELD_GIVE * held.get() }],
      };
    },
    webDeps([start, end, pull, held, amount, place, length])
  ) as unknown as ViewStyle;

  const jumpTo = useCallback(
    (to: number, long: number) => {
      start.set(to);
      end.set(to + long);
    },
    [start, end]
  );
  /** Let go at `velocity`, in points a millisecond, it carries that on. */
  const glideTo = useCallback(
    (to: number, long: number, velocity?: number) => {
      const onward = to > start.get();
      springTo(start, to, onward ? trail : spring, { velocity });
      springTo(end, to + long, onward ? spring : trail, { velocity });
      springTo(pull, 0, spring);
      springTo(held, 0, spring);
    },
    [start, end, held, pull, spring, trail]
  );
  /** -1 toward the items before it, 1 toward the ones after, 0 back to its own place. */
  const reachFor = useCallback((side: number) => springTo(pull, side, spring), [pull, spring]);

  return useMemo(
    () => ({
      style,
      /** Its two edges and how much it's held, for a drag that moves it. */
      start,
      end,
      held,
      jumpTo,
      glideTo,
      reachFor,
    }),
    [style, start, end, held, jumpTo, glideTo, reachFor]
  );
};
