import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useSpringTo } from './useSpringTo';

/** A bar along the bottom that leaves past the edge, `distance` down, and comes back; out of sight it draws nothing. */
export const useAwayStyle = (away: boolean, distance: number, spring: SpringShape) => {
  const gone = useSpringTo(away ? 1 : 0, spring);
  return useAnimatedStyle(
    () => {
      const at = gone.get();
      return {
        opacity: at >= 1 ? 0 : 1,
        transform: [{ translateY: Math.max(0, at) * distance }],
      };
    },
    webDeps([gone, distance])
  ) as unknown as ViewStyle;
};
