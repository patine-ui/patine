import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** Fades a layer from `from` to `to` with the strongest of two values: a hover and a focus, say. */
export const useGlowStyle = (
  value: SharedValue<number>,
  { from = 0, to = 1, or }: { from?: number; to?: number; or?: SharedValue<number> } = {}
) =>
  useAnimatedStyle(
    () => {
      const own = value.get();
      const other = or ? or.get() : 0;
      return { opacity: from + (to - from) * Math.min(1, Math.max(0, own, other)) };
    },
    webDeps([value, or, from, to])
  ) as unknown as ViewStyle;
