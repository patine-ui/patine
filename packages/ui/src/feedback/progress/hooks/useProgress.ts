import { useFillStyle } from '@/core/animation/hooks/useFillStyle';
import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { useSweepStyle } from '@/core/animation/hooks/useSweepStyle';
import type { Theme } from '@/core/theme/theme.types';
import { INDETERMINATE_SHARE } from '@/feedback/progress/progress.constants';

/** The fill's width on a spring, or the sweeping segment's position while the amount is unknown. */
export const useProgress = (ratio: number | null, theme: Theme) => {
  const indeterminate = ratio === null;
  const fill = useFillStyle(useSpringTo(ratio ?? 0, theme.motion.springs.heavy));
  const sweep = useSweepStyle(indeterminate, INDETERMINATE_SHARE);
  const reduced = useReducedMotion();
  return {
    indeterminate,
    /** The determinate fill's style */
    fill,
    // Reduced motion holds a still, full-width segment instead of one parked off the end.
    segment: reduced
      ? { start: '0%' as const, width: '100%' as const, opacity: 0.5 }
      : [{ width: `${INDETERMINATE_SHARE * 100}%` as const }, sweep],
  };
};
