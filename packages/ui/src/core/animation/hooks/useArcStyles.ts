import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** Where each half circle starts, in degrees, out of sight behind its own half of the ring. */
const RIGHT_FROM = -135;
const LEFT_FROM = 45;

/** The two half circles a ring is filled with, clockwise from the top: `at`, 0 to 1, turns the right one, then the left. */
export const useArcStyles = (at: SharedValue<number>) => {
  const right = useAnimatedStyle(
    () => ({ transform: [{ rotate: `${RIGHT_FROM + Math.min(0.5, Math.max(0, at.get())) * 360}deg` }] }),
    webDeps([at])
  ) as unknown as ViewStyle;
  const left = useAnimatedStyle(
    () => ({ transform: [{ rotate: `${LEFT_FROM + (Math.min(1, Math.max(0.5, at.get())) - 0.5) * 360}deg` }] }),
    webDeps([at])
  ) as unknown as ViewStyle;
  return {
    right,
    left,
  };
};
