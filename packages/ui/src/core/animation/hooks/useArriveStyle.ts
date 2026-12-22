import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { ArriveOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';

/** It's solid by this share of the way in, so the weight of the landing is seen. */
const SOLID_AT = 0.6;

/** What arrives over the screen: it fades in early, then lands from where it comes from and a little small. */
export const useArriveStyle = (progress: SharedValue<number>, { x = 0, y = 0, scaleFrom = 1, tight = false, drag }: ArriveOptions) =>
  useAnimatedStyle(
    () => {
      const now = progress.get();
      const at = tight ? Math.min(1, now) : now;
      const pulled = drag ? drag.get() : 0;
      return {
        opacity: Math.min(1, Math.max(0, at / SOLID_AT)),
        transform: [{ translateX: x * (1 - at) + pulled }, { translateY: y * (1 - at) }, { scale: scaleFrom + (1 - scaleFrom) * at }],
      };
    },
    webDeps([progress, drag, x, y, scaleFrom, tight])
  ) as unknown as ViewStyle;
