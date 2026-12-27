import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useSpringTo } from './useSpringTo';

/** Where a popping mark starts growing from, as a share of its size. */
const POP_FROM = 0.5;

/** `usePop` on a spring: a mark grows in from half size, past it and back when the spring bounces, and shrinks away when turned off. */
export const useSpringPop = (on: boolean, spring: SpringShape) => {
  const progress = useSpringTo(on ? 1 : 0, spring);
  return useAnimatedStyle(
    () => {
      const at = progress.get();
      return {
        opacity: Math.min(1, Math.max(0, at * 2)),
        transform: [{ scale: POP_FROM + (1 - POP_FROM) * at }],
      };
    },
    webDeps([progress])
  ) as unknown as ViewStyle;
};
