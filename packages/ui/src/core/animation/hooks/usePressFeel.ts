import { useEffect, useMemo } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import type { PressFeel } from '@/core/animation/animation.types';
import { springTo } from '@/core/animation/feel.utils';
import type { Theme } from '@/core/theme/theme.types';

/**
 * How everything pressable in the library feels: a value that rises under a mouse and one that rises while held, both on
 * the theme's `snap` spring, on the UI thread and without a render. Each component turns them into what fits it with
 * `useLiftStyle`, `useGlowStyle` or `useSlideStyle`.
 */
export const usePressFeel = (theme: Theme, disabled = false): PressFeel => {
  const hover = useSharedValue(0);
  const held = useSharedValue(0);
  const { snap } = theme.motion.springs;
  // A control disabled under the mouse gets no hover-out or press-out, so it's put down here.
  useEffect(() => {
    if (!disabled) return;
    springTo(hover, 0, snap);
    springTo(held, 0, snap);
  }, [disabled, hover, held, snap]);
  return useMemo(
    () => ({
      hover,
      held,
      handlers: {
        onHoverIn: () => !disabled && springTo(hover, 1, snap),
        onHoverOut: () => springTo(hover, 0, snap),
        onPressIn: () => !disabled && springTo(held, 1, snap),
        onPressOut: () => springTo(held, 0, snap),
      },
    }),
    [disabled, hover, held, snap]
  );
};
