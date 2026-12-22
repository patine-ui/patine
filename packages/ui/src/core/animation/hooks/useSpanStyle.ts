import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { SpanOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';

/** The filled part of a track: from its start to `to`, or between `from` and `to`, each 0 to 1 of the way. */
export const useSpanStyle = (to: SharedValue<number>, { from, span, inset, rtl }: SpanOptions) => {
  const side = rtl ? -1 : 1;
  return useAnimatedStyle(
    () => {
      const start = from ? inset + span * from.get() : 0;
      return {
        width: Math.max(0, inset + span * to.get() - start),
        transform: [{ translateX: side * start }],
      };
    },
    webDeps([to, from, span, inset, side])
  ) as unknown as ViewStyle;
};
