import { useFillStyle, useReducedMotion, useSpringTo, useSweep } from '@/core/animation';
import type { AnimatedInterpolation } from '@/core/animation/animation.types';
import type { Theme } from '@/core/theme/theme.types';
import { INDETERMINATE_SHARE } from '@/feedback/progress/progress.constants';

/** The fill's width on a spring, or the sweeping segment's position while the amount is unknown. */
export const useProgress = (ratio: number | null, theme: Theme) => {
  const indeterminate = ratio === null;
  const fill = useFillStyle(useSpringTo(ratio ?? 0, theme.motion.springs.heavy));
  const sweep = useSweep(indeterminate);
  const reduced = useReducedMotion();
  return {
    indeterminate,
    /** The determinate fill's style */
    fill,
    // Reduced motion holds a still, full-width segment instead of one parked off the end.
    segment: reduced
      ? { start: '0%' as const, width: '100%' as const, opacity: 0.5 }
      : {
          start: sweep.interpolate({
            inputRange: [0, 1],
            outputRange: [`${-INDETERMINATE_SHARE * 100}%`, '100%'],
          }) as AnimatedInterpolation<string>,
          width: `${INDETERMINATE_SHARE * 100}%` as const,
        },
  };
};
