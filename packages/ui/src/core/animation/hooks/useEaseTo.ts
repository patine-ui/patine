import { useEffect, useRef } from 'react';

import { type SharedValue, useSharedValue } from 'react-native-reanimated';

import { easeTo } from '@/core/animation/feel.utils';

/** `useSpringTo` on the standard ease, for a fade or a stroke that takes `duration` ms: it starts at `target`, or at `from`, and eases to each new one after `delay` ms. */
export const useEaseTo = (target: number, duration: number, delay = 0, from = target): SharedValue<number> => {
  const value = useSharedValue(from);
  const last = useRef(from);
  useEffect(() => {
    if (last.current === target) return;
    last.current = target;
    easeTo(value, target, { duration, delay });
  }, [target, duration, delay, value]);
  return value;
};
