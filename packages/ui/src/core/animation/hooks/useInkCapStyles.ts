import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { InkRing } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { inkDeps, inkLength } from '@/core/animation/ink.utils';

/**
 * The round ends of a ring of ink, `radius` from its middle. The front one runs with the head and is what falls to the middle; the
 * other stands at the tail until then.
 */
export const useInkCapStyles = ({ ink, drop }: Pick<InkRing, 'ink' | 'drop'>, radius: number) => {
  const head = useAnimatedStyle(
    () => ({
      transform: [
        { translateX: radius },
        { translateY: radius },
        { rotate: `${Math.min(1, inkLength(ink)) * 360}deg` },
        { translateY: -radius * (1 - drop.get()) },
      ],
    }),
    webDeps([...inkDeps(ink), drop, radius])
  ) as unknown as ViewStyle;
  const tail = useAnimatedStyle(
    () => ({
      opacity: drop.get() > 0 ? 0 : 1,
      transform: [{ translateX: radius }],
    }),
    webDeps([drop, radius])
  ) as unknown as ViewStyle;
  return {
    head,
    tail,
  };
};
