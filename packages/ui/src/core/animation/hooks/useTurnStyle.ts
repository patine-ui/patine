import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';
import { useSpringTo } from './useSpringTo';

/** A chevron turned over: `closed` and `open` in degrees. */
const OVER = { closed: 0, open: 180 };

/** A chevron: it turns over (or by a `turn` of its own) as what it opens opens, and under a mouse it dips the way it points. */
export const useTurnStyle = (
  open: boolean,
  spring: SpringShape,
  hover: SharedValue<number> | undefined,
  dip: number,
  { closed: from, open: to }: { closed: number; open: number } = OVER
) => {
  const turn = useSpringTo(open ? 1 : 0, spring);
  const amount = useReducedMotion() ? 0 : dip;
  return useAnimatedStyle(
    () => {
      const at = turn.get();
      const over = hover ? hover.get() : 0;
      return { transform: [{ translateY: amount * over * (1 - 2 * at) }, { rotate: `${from + (to - from) * at}deg` }] };
    },
    webDeps([turn, hover, amount, from, to])
  ) as unknown as ViewStyle;
};
