import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { PressFeel, SlideOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';

/** A thumb between two ends: under a mouse it leans toward the side a press would send it to, and it stretches that way while held. */
export const useSlideStyle = (
  progress: SharedValue<number>,
  { hover, held }: Pick<PressFeel, 'hover' | 'held'>,
  { from, to, scaleFrom = 1, lean, stretch }: SlideOptions
) => {
  const amount = useReducedMotion() ? 0 : 1;
  return useAnimatedStyle(
    () => {
      const at = progress.get();
      const push = lean * Math.sign(to - from) * (1 - 2 * at) * Math.max(hover.get(), held.get()) * amount;
      const scale = scaleFrom + (1 - scaleFrom) * at;
      return {
        transform: [
          { translateX: from + (to - from) * at + push },
          { scaleX: scale * (1 + stretch * held.get() * amount) },
          { scaleY: scale },
        ],
      };
    },
    webDeps([progress, hover, held, from, to, scaleFrom, lean, stretch, amount])
  ) as unknown as ViewStyle;
};
