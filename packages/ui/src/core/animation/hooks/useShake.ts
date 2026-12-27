import { useEffect, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { SHAKE_SPEED } from '@/core/animation/animation.constants';
import type { SpringShape } from '@/core/animation/animation.types';
import { springTo, webDeps } from '@/core/animation/feel.utils';

/** Too little to see, in points. */
const SHAKE_START = 0.01;

/** `useShake`'s own move, in points, for a view that has another animated transform to put it in. */
export const useShakeOffset = (cause: string | boolean | undefined, spring: SpringShape) => {
  const x = useSharedValue(0);
  const last = useRef(cause);
  useEffect(() => {
    if (last.current === cause) return;
    last.current = cause;
    if (!cause) return;
    // Reanimated skips an animation that is already at its target, whatever its speed, so it starts a hair off.
    x.set(-SHAKE_START);
    springTo(x, 0, spring, { velocity: SHAKE_SPEED });
  }, [cause, spring, x]);
  return x;
};

/** Knocks a view sideways once when `cause` turns on or becomes another one, and lets the spring bring it back. Not for one it mounts with. */
export const useShake = (cause: string | boolean | undefined, spring: SpringShape) => {
  const x = useShakeOffset(cause, spring);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }), webDeps([x])) as unknown as ViewStyle;
};
