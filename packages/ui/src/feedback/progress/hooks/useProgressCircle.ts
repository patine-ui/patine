import { useAngleStyle } from '@/core/animation/hooks/useAngleStyle';
import { useArcStyles } from '@/core/animation/hooks/useArcStyles';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { useTurning } from '@/core/animation/hooks/useTurning';
import type { Theme } from '@/core/theme/theme.types';
import { CIRCLE_SHARE, CIRCLE_TURN_MS } from '@/feedback/progress/progress.constants';

/** The turns of the ring's two half circles, each seen through its own half, and of the whole ring while the amount is unknown. */
export const useProgressCircle = (ratio: number | null, theme: Theme) => {
  const { right, left } = useArcStyles(useSpringTo(ratio ?? CIRCLE_SHARE, theme.motion.springs.heavy));
  const unknown = ratio === null;
  // Once the amount is known the ring stands straight, wherever its turn was.
  const ring = useAngleStyle(useTurning(unknown, CIRCLE_TURN_MS), unknown ? 360 : 0);
  return {
    right,
    left,
    ring,
  };
};
