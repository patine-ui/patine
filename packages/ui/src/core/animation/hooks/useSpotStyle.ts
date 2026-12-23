import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { SpotOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';

/** A thumb on a pad, `x` across and `y` down, or on a track with `x` alone, each 0 to 1 of the way: it grows a little under a mouse and more while held. */
export const useSpotStyle = (x: SharedValue<number>, { y, hover, held, grow }: SpotOptions) =>
  useAnimatedStyle(
    () => {
      const over = hover && grow ? hover.get() * grow.hover : 0;
      const down = held && grow ? held.get() * grow.held : 0;
      const scale = 1 + Math.max(over, down);
      const left = `${x.get() * 100}%`;
      return y ? { left, top: `${y.get() * 100}%`, transform: [{ scale }] } : { left, transform: [{ scale }] };
    },
    webDeps([x, y, hover, held, grow])
  ) as unknown as ViewStyle;
