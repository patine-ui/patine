import { useCallback, useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { holdAt, springTo, webDeps } from '@/core/animation/feel.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { SLIDE_DISTANCE } from '@/core/core.constants';
import { useDirection } from '@/core/theme/ThemeProvider';
import { resist } from '@/core/utils/swipe.utils';

/** How much the content has faded when it's furthest away: never to nothing, or each change would blink. */
const SLIDE_FADE = 0.7;
/** How much shorter the pull is when there is nothing on that side. */
const DEAD_END = 0.3;

/**
 * Content that changes in place, on a spring and the UI thread. `from(1)` brings the next in from the side it's on, `from(-1)`
 * the one before. Under a finger it leans along with `follow`, less when that side has nothing, and `settle` lets it back.
 */
export const useSpringSlide = (spring: SpringShape) => {
  const rtl = useDirection() === 'rtl';
  const away = useSharedValue(0);

  const from = useCallback(
    (side: number) => {
      if (isReducedMotion()) {
        away.set(0);
        return;
      }
      away.set(side * (rtl ? -1 : 1));
      springTo(away, 0, spring);
    },
    [away, rtl, spring]
  );
  const hold = useCallback(() => {
    holdAt(away);
  }, [away]);
  const follow = useCallback(
    (dx: number, open: boolean) => {
      if (!isReducedMotion()) away.set(resist(dx, SLIDE_DISTANCE * (open ? 1 : DEAD_END)) / SLIDE_DISTANCE);
    },
    [away]
  );
  const settle = useCallback(() => {
    springTo(away, 0, spring);
  }, [away, spring]);
  const style = useAnimatedStyle(
    () => {
      const at = away.get();
      return {
        opacity: 1 - SLIDE_FADE * Math.min(1, Math.abs(at)),
        transform: [{ translateX: at * SLIDE_DISTANCE }],
      };
    },
    webDeps([away])
  ) as unknown as ViewStyle;

  return useMemo(
    () => ({
      style,
      from,
      hold,
      follow,
      settle,
    }),
    [style, from, hold, follow, settle]
  );
};
