import { useAnimatedTo, useCycle } from '@/core/animation';
import type { AnimatedInterpolation } from '@/core/animation/animation.types';
import { CIRCLE_SHARE, CIRCLE_TURN_MS, PROGRESS_FILL_MS } from '@/feedback/progress/progress.constants';

/** The turns of the ring's two half circles, each seen through its own half, and of the whole ring while the amount is unknown. */
export const useProgressCircle = (ratio: number | null) => {
  const fill = useAnimatedTo(ratio ?? CIRCLE_SHARE, { duration: PROGRESS_FILL_MS });
  const cycle = useCycle(ratio === null, CIRCLE_TURN_MS);
  const turn = (outputRange: string[]) => fill.interpolate({ inputRange: [0, 0.5, 1], outputRange }) as AnimatedInterpolation<string>;
  return {
    right: { transform: [{ rotate: turn(['-135deg', '45deg', '45deg']) }] },
    left: { transform: [{ rotate: turn(['45deg', '45deg', '225deg']) }] },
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
