import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

interface StrokeOptions {
  /** The part of `at` it's drawn during */
  from: number;
  to: number;
  angle: string;
  /** Where it starts, in points */
  x?: number;
  y?: number;
}

/** One stroke of a mark, turned to `angle` and drawn out from its start as `at` goes from `from` to `to`. */
export const useStrokeStyle = (at: SharedValue<number>, { from, to, angle, x = 0, y = 0 }: StrokeOptions) =>
  useAnimatedStyle(
    () => ({
      transform: [
        { translateX: x },
        { translateY: y },
        { rotate: angle },
        { scaleX: Math.min(1, Math.max(0, (at.get() - from) / (to - from))) },
      ],
    }),
    webDeps([at, from, to, angle, x, y])
  ) as unknown as ViewStyle;
