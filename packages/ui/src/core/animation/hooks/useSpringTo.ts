import { useEffect, useRef } from 'react';

import { type SharedValue, useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { springTo } from '@/core/animation/feel.utils';

/** A shared value that starts at `target` and springs to each new one from wherever it is, so a change of mind mid-way turns it around. */
export const useSpringTo = (target: number, spring: SpringShape): SharedValue<number> => {
  const value = useSharedValue(target);
  const last = useRef(target);
  useEffect(() => {
    if (last.current === target) return;
    last.current = target;
    springTo(value, target, spring);
  }, [target, spring, value]);
  return value;
};
