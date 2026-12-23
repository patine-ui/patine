import { useCallback, useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';

/** How much a tick swells it, as a share of its size. */
const SWELL = 0.05;

/** A small knock each time something passes by: `tick()` swells the view a touch and it springs back, so fast ticks keep it swollen. */
export const useTick = (spring: SpringShape) => {
  const at = useSharedValue(0);
  const tick = useCallback(() => {
    if (isReducedMotion()) return;
    at.set(1);
    springTo(at, 0, spring);
  }, [at, spring]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + SWELL * at.get() }] }), webDeps([at])) as unknown as ViewStyle;
  return useMemo(
    () => ({
      style,
      tick,
    }),
    [style, tick]
  );
};
