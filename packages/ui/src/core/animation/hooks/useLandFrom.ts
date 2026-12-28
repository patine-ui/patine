import { useLayoutEffect } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';

/** Each time `landing` changes, a view comes down to its own size from `from` times it: what was just chosen settling into its place. */
export const useLandFrom = (from: number, landing: number, spring: SpringShape) => {
  const scale = useSharedValue(1);
  useLayoutEffect(() => {
    if (!landing) return;
    scale.set(from);
    springTo(scale, 1, spring);
  }, [from, landing, spring, scale]);
  return useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }), webDeps([scale])) as unknown as ViewStyle;
};
