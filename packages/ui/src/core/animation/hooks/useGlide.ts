import { useCallback, useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';

export interface GlideOptions {
  spring: SpringShape;
  /** The style keys its place and its length go to: a column's `top` and `height`, a row's `left` and `width` */
  keys: { place: 'left' | 'end' | 'top'; length: 'width' | 'height' };
  /** How far it reaches toward an item under a mouse, in points */
  reach: number;
}

/**
 * The marker that slides between the items of a row or a column: it jumps into place the first time, springs to each new item
 * from wherever it is, and reaches toward the item a press would send it to.
 */
export const useGlide = ({ spring, keys: { place, length }, reach }: GlideOptions) => {
  const at = useSharedValue(0);
  const size = useSharedValue(0);
  const pull = useSharedValue(0);
  const amount = useReducedMotion() ? 0 : reach;

  const style = useAnimatedStyle(
    () => {
      const toward = pull.get() * amount;
      return {
        [place]: at.get() + Math.min(0, toward),
        [length]: size.get() + Math.abs(toward),
      };
    },
    webDeps([at, size, pull, amount, place, length])
  ) as unknown as ViewStyle;

  const jumpTo = useCallback(
    (to: number, long: number) => {
      at.set(to);
      size.set(long);
    },
    [at, size]
  );
  const glideTo = useCallback(
    (to: number, long: number) => {
      springTo(at, to, spring);
      springTo(size, long, spring);
      springTo(pull, 0, spring);
    },
    [at, pull, size, spring]
  );
  /** -1 toward the items before it, 1 toward the ones after, 0 back to its own place. */
  const reachFor = useCallback((side: number) => springTo(pull, side, spring), [pull, spring]);

  return useMemo(
    () => ({
      style,
      jumpTo,
      glideTo,
      reachFor,
    }),
    [style, jumpTo, glideTo, reachFor]
  );
};
