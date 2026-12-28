import { useEffect } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';

/** A cover over something `height` tall that lifts off from the foot upward as `done` goes from 0 to 1. */
export const useVeil = (done: number, height: number, spring: SpringShape) => {
  const lifted = useSharedValue(done);
  useEffect(() => {
    springTo(lifted, done, spring, { clamp: true });
  }, [done, spring, lifted]);
  return useAnimatedStyle(
    () => ({ transform: [{ translateY: -lifted.get() * height }] }),
    webDeps([height, lifted])
  ) as unknown as ViewStyle;
};
