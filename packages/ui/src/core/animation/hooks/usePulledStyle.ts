import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** What's behind something shown: in with `progress`, and thinner the further it's `pulled`, none left at `reach`. */
export const usePulledStyle = (progress: SharedValue<number>, pulled: SharedValue<number>, reach: number) =>
  useAnimatedStyle(
    () => ({ opacity: Math.min(1, Math.max(0, progress.get())) * Math.min(1, Math.max(0, 1 - pulled.get() / reach)) }),
    webDeps([progress, pulled, reach])
  ) as unknown as ViewStyle;
