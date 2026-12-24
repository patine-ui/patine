import { useCallback, useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape, TickOptions } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';

/** A small knock each time something passes by: `tick()` swells the view a touch and it springs back, so fast ticks keep it swollen. */
export const useTick = (spring: SpringShape, { swell = 0.05, axis = 'both', shake }: TickOptions = {}) => {
  const at = useSharedValue(0);
  const tick = useCallback(() => {
    if (isReducedMotion()) return;
    at.set(1);
    springTo(at, 0, spring);
  }, [at, spring]);
  const style = useAnimatedStyle(
    () => {
      const size = 1 + swell * at.get();
      return { transform: [{ translateX: shake ? shake.get() : 0 }, axis === 'y' ? { scaleY: size } : { scale: size }] };
    },
    webDeps([at, swell, axis, shake])
  ) as unknown as ViewStyle;
  return useMemo(
    () => ({
      style,
      tick,
    }),
    [style, tick]
  );
};
