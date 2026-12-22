import { useMemo } from 'react';

import { MARK_STROKES } from '@/actions/button/button.constants';
import { strokeStyle } from '@/actions/button/button.utils';
import { DURATION, useAnimatedToggle } from '@/core/animation';
import type { AnimatedInterpolation } from '@/core/animation/animation.types';

/** A mark's strokes as styles, drawn one after the other while `on`, as a hand draws them. Drawn at once with reduce motion. */
export const useDrawnStrokes = (mark: keyof typeof MARK_STROKES, on: boolean, color: string) => {
  const progress = useAnimatedToggle(on, DURATION.base);
  return useMemo(
    () =>
      MARK_STROKES[mark].map((stroke, i) => {
        const inputRange = i === 0 ? [0, 0.4] : [0.4, 1];
        const drawn: AnimatedInterpolation = progress.interpolate({ inputRange, outputRange: [0, 1], extrapolate: 'clamp' });
        return {
          key: stroke.angle,
          style: {
            ...strokeStyle(stroke, color),
            transform: [{ rotate: stroke.angle }, { scaleX: drawn }],
          },
        };
      }),
    [mark, color, progress]
  );
};
