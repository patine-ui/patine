import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import type { LiftOptions, PressFeel } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';

type Transforms = Extract<NonNullable<ViewStyle['transform']>, readonly unknown[]>;

/** Rises under a mouse and gives under a press. Holds still with reduce motion, where a tint alone answers. */
export const useLiftStyle = (
  { hover, held }: Pick<PressFeel, 'hover' | 'held'>,
  { rise = 0, lift = 0, give = 0, transform }: LiftOptions
) => {
  const amount = useReducedMotion() ? 0 : 1;
  const own = (Array.isArray(transform) ? transform : []) as Transforms;
  return useAnimatedStyle(
    () => {
      const up = hover.get() * amount;
      const down = held.get() * amount;
      // Held, it comes back down to where it rests before it gives.
      return { transform: [...own, { translateY: -rise * up * (1 - down) }, { scale: 1 + lift * up * (1 - down) - give * down }] };
    },
    webDeps([hover, held, rise, lift, give, amount, transform])
  ) as unknown as ViewStyle;
};
