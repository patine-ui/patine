import { useLayoutEffect, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { easeTo, webDeps } from '@/core/animation/feel.utils';

/** A column's width: it eases to each new one over `duration` ms, or is there at once with `cut` and with reduce motion. */
export const useWidthStyle = (width: number, { duration, cut = false }: { duration: number; cut?: boolean }) => {
  const now = useSharedValue(width);
  const last = useRef(width);
  useLayoutEffect(() => {
    if (last.current === width) return;
    last.current = width;
    easeTo(now, width, { duration: cut ? 0 : duration });
  }, [cut, duration, now, width]);
  return useAnimatedStyle(() => ({ width: now.get() }), webDeps([now])) as unknown as ViewStyle;
};
