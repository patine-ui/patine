import { useArcStyles, useCycle, useSpringTo } from '@/core/animation';
import type { AnimatedInterpolation } from '@/core/animation/animation.types';
import type { Theme } from '@/core/theme/theme.types';
import { CIRCLE_SHARE, CIRCLE_TURN_MS } from '@/feedback/progress/progress.constants';

/** The turns of the ring's two half circles, each seen through its own half, and of the whole ring while the amount is unknown. */
export const useProgressCircle = (ratio: number | null, theme: Theme) => {
  const { right, left } = useArcStyles(useSpringTo(ratio ?? CIRCLE_SHARE, theme.motion.springs.heavy));
  const cycle = useCycle(ratio === null, CIRCLE_TURN_MS);
  return {
    right,
    left,
    ring:
      ratio === null
        ? {
            transform: [
              { rotate: cycle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) as AnimatedInterpolation<string> },
            ],
          }
        : undefined,
  };
};
