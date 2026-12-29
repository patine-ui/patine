import { useEffect } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import type { ArriveOptions, SpringShape } from '@/core/animation/animation.types';
import { springTo } from '@/core/animation/feel.utils';
import { useArriveStyle } from './useArriveStyle';

/** A view that lands as it mounts, `delay` ms after: a few of them given longer and longer delays come one after another. */
export const useEnter = (play: boolean, delay: number, spring: SpringShape, from: ArriveOptions) => {
  const at = useSharedValue(play ? 0 : 1);
  useEffect(() => {
    springTo(at, 1, spring, { delay });
  }, [at, delay, spring]);
  return useArriveStyle(at, from);
};
