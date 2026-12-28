import { useEffect } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';

interface GrowSizes {
  /** The box's side, and the circle in it, at rest */
  rest: number;
  /** The box's side when open, and the window in it */
  open: number;
  window: number;
}

/**
 * A small circle opening into a larger window as one movement: the box grows, and whichever of the two is drawn in it, the
 * one at rest or the one open, is scaled to the same circle all the way, so changing between them shows no seam.
 */
export const useGrow = (open: boolean, { rest, open: full, window }: GrowSizes, spring: SpringShape) => {
  const at = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    springTo(at, open ? 1 : 0, spring, { clamp: true });
  }, [open, spring, at]);
  const box = useAnimatedStyle(
    () => {
      const side = rest + (full - rest) * at.get();
      return {
        width: side,
        height: side,
      };
    },
    webDeps([at, rest, full])
  ) as unknown as ViewStyle;
  const small = useAnimatedStyle(
    () => ({ transform: [{ scale: (rest + (window - rest) * at.get()) / rest }] }),
    webDeps([at, rest, window])
  ) as unknown as ViewStyle;
  const large = useAnimatedStyle(
    () => ({ transform: [{ scale: (rest + (window - rest) * at.get()) / window }] }),
    webDeps([at, rest, window])
  ) as unknown as ViewStyle;
  return {
    box,
    small,
    large,
  };
};
