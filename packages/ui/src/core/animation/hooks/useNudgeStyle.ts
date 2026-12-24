import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';
import { useSpringTo } from './useSpringTo';

/** Shifted `by` points along an axis, on a spring: what leans the way a press would send it. Holds still with reduce motion. */
export const useNudgeStyle = (by: number, spring: SpringShape, axis: 'x' | 'y' = 'x') => {
  const at = useSpringTo(useReducedMotion() ? 0 : by, spring);
  return useAnimatedStyle(
    () => ({ transform: axis === 'x' ? [{ translateX: at.get() }] : [{ translateY: at.get() }] }),
    webDeps([at, axis])
  ) as unknown as ViewStyle;
};
