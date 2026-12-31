import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import type { RevealOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';

/** One row that opens into all of them: `clip` grows from `from` to `to` points high, and `content` starts `offset` points up, so the row stays in place. Open, it is as high as what is in it. */
export const useRevealStyles = (progress: SharedValue<number>, { from, to, offset }: RevealOptions) => {
  const clip = useAnimatedStyle(
    () => ({ height: progress.get() >= 1 ? ('auto' as const) : from + (to - from) * progress.get() }),
    webDeps([progress, from, to])
  );
  const content = useAnimatedStyle(() => ({ transform: [{ translateY: -offset * (1 - progress.get()) }] }), webDeps([progress, offset]));
  return {
    clip: clip as unknown as ViewStyle,
    content: content as unknown as ViewStyle,
  };
};
