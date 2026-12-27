import { useMemo, useRef } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import { DURATION, SPRING } from '@/core/animation/animation.constants';
import { easeTo, springTo } from '@/core/animation/feel.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';
import { PRESS_SCALE } from '@/core/core.constants';

/** The press letting go. */
const RELEASE = { mass: 1, ...SPRING.snap };

/** A slight shrink while held that springs back: `scale` is the pressable's size, as a share of its own. */
export const usePressScale = () => {
  const scale = useSharedValue(1);
  const pressedAt = useRef(0);
  return useMemo(
    () => ({
      scale,
      onPressIn: () => {
        pressedAt.current = Date.now();
        // A shrink is motion: with reduce motion on, the dim alone answers the press.
        if (!isReducedMotion()) easeTo(scale, PRESS_SCALE, { duration: DURATION.instant });
      },
      // A quick tap still shows the press before letting go of it.
      onPressOut: () => springTo(scale, 1, RELEASE, { delay: Math.max(0, DURATION.instant - (Date.now() - pressedAt.current)) }),
    }),
    [scale]
  );
};
