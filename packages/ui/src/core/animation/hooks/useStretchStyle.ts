import { useEffect } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { StretchOptions } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';

/** A band from `start` to `end`, each 0 to 1 across: it grows out of its start when it's first drawn, and each end stretches to a new place. */
export const useStretchStyle = ({ start, end, rtl, spring }: StretchOptions) => {
  const from = useSharedValue(start);
  const to = useSharedValue(start);
  useEffect(() => {
    springTo(from, start, spring, { clamp: true });
    springTo(to, end, spring, { clamp: true });
  }, [end, from, spring, start, to]);
  return useAnimatedStyle(
    () => {
      const before = `${from.get() * 100}%`;
      const after = `${(1 - to.get()) * 100}%`;
      return rtl ? { left: after, right: before } : { left: before, right: after };
    },
    webDeps([from, to, rtl])
  ) as unknown as ViewStyle;
};
