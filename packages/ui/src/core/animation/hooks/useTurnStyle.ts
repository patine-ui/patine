import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';
import { useSpringTo } from './useSpringTo';

/** A chevron: it turns over as what it opens opens, and under a mouse it dips the way it points. */
export const useTurnStyle = (open: boolean, spring: SpringShape, hover: SharedValue<number> | undefined, dip: number) => {
  const turn = useSpringTo(open ? 1 : 0, spring);
  const amount = useReducedMotion() ? 0 : dip;
  return useAnimatedStyle(
    () => {
      const at = turn.get();
      const over = hover ? hover.get() : 0;
      return { transform: [{ translateY: amount * over * (1 - 2 * at) }, { rotate: `${at * 180}deg` }] };
    },
    webDeps([turn, hover, amount])
  ) as unknown as ViewStyle;
};
