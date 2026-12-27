import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { BreathOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';

/** How small it rests, as a share of its size. */
const SMALL = 0.8;

/** One of a row that breathes in turn over a loop: it brightens from `min` and grows to its own size at `peak`, and rests `reach` to either side. All of them rest alike when reducing motion. */
export const useBreathStyle = (turn: SharedValue<number>, { peak, reach, min }: BreathOptions) => {
  const still = useReducedMotion();
  return useAnimatedStyle(
    () => {
      const near = still ? 0 : Math.max(0, 1 - Math.abs(turn.get() - peak) / reach);
      const lit = near * near * (3 - 2 * near);
      return {
        opacity: min + (1 - min) * lit,
        transform: [{ scale: still ? 1 : SMALL + (1 - SMALL) * lit }],
      };
    },
    webDeps([turn, peak, reach, min, still])
  ) as unknown as ViewStyle;
};
