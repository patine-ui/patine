import { useCallback, useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { SLIDE_DISTANCE } from '@/core/core.constants';
import { useDirection } from '@/core/theme/ThemeProvider';

/** `useSlideIn` on a spring and the UI thread: content that changed comes in from the side it's on, `from(1)` for the next, `from(-1)` for the one before. */
export const useSpringSlide = (spring: SpringShape) => {
  const rtl = useDirection() === 'rtl';
  const away = useSharedValue(0);

  const from = useCallback(
    (side: number) => {
      if (isReducedMotion()) return;
      away.set(side * (rtl ? -1 : 1));
      springTo(away, 0, spring);
    },
    [away, rtl, spring]
  );
  const style = useAnimatedStyle(
    () => {
      const at = away.get();
      return {
        opacity: Math.max(0, 1 - Math.abs(at)),
        transform: [{ translateX: at * SLIDE_DISTANCE }],
      };
    },
    webDeps([away])
  ) as unknown as ViewStyle;

  return useMemo(
    () => ({
      style,
      from,
    }),
    [style, from]
  );
};
