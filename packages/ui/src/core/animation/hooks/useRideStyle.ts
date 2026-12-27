import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { RideOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';

/** What rides along a track, `at` from 0 to 1 of the way: a slider's thumb, which grows a little under a mouse and more while held. */
export const useRideStyle = (at: SharedValue<number>, { span, rtl, hover, held, grow }: RideOptions) => {
  const side = rtl ? -1 : 1;
  return useAnimatedStyle(
    () => {
      const over = hover && grow ? hover.get() * grow.hover : 0;
      const down = held && grow ? held.get() * grow.held : 0;
      return { transform: [{ translateX: side * span * at.get() }, { scale: 1 + Math.max(over, down) }] };
    },
    webDeps([at, span, side, hover, held, grow])
  ) as unknown as ViewStyle;
};
