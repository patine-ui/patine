import { useLayoutEffect } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';

/**
 * A row that a new order has just moved: it starts where it was, `shift` points from its new place, and springs home. `order`
 * says which order that is, so a move of the same length twice is still two moves.
 */
export const useShiftFrom = (shift: number, order: unknown, spring: SpringShape) => {
  const offset = useSharedValue(0);
  // A layout effect, so the browser never paints the row in its new place first.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new order moves it
  useLayoutEffect(() => {
    if (shift === 0) return;
    offset.set(offset.get() + shift);
    springTo(offset, 0, spring);
  }, [order]);
  return useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }), webDeps([offset])) as unknown as ViewStyle;
};
