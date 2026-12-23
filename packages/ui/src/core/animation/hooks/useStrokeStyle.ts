import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** One stroke of a mark, turned to `angle` and drawn out from its start as `at` goes from `from` to `to`. */
export const useStrokeStyle = (at: SharedValue<number>, { from, to, angle }: { from: number; to: number; angle: string }) =>
  useAnimatedStyle(
    () => ({ transform: [{ rotate: angle }, { scaleX: Math.min(1, Math.max(0, (at.get() - from) / (to - from))) }] }),
    webDeps([at, from, to, angle])
  ) as unknown as ViewStyle;
