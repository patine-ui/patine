import { type SharedValue, useAnimatedReaction } from 'react-native-reanimated';

import { onJS, webDeps } from '@/core/animation/feel.utils';

/** Too close to tell apart. */
const NEAR = 0.005;

/** Calls `onReach` once, as `value` comes to `at` while `active`: when it's seen to arrive, and not when its spring has settled a second later. */
export const useReached = (value: SharedValue<number>, at: number, active: boolean, onReach: () => void) =>
  useAnimatedReaction(
    () => active && Math.abs(at - value.get()) < NEAR,
    (there, was) => {
      if (there && !was) onJS(onReach)();
    },
    webDeps([value, at, active, onReach])
  );
