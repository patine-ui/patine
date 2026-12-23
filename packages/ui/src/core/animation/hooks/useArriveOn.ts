import { useEffect, useRef } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import type { ArriveOptions, SpringShape } from '@/core/animation/animation.types';
import { springTo } from '@/core/animation/feel.utils';
import { useArriveStyle } from './useArriveStyle';

/** What's in a view arrives anew each time `cause` becomes another one: a message that changes under a field. In place for the one it mounts with. */
export const useArriveOn = (cause: string | undefined, spring: SpringShape, from: ArriveOptions) => {
  const at = useSharedValue(1);
  const last = useRef(cause);
  useEffect(() => {
    if (last.current === cause) return;
    last.current = cause;
    if (cause === undefined) return;
    at.set(0);
    springTo(at, 1, spring);
  }, [at, cause, spring]);
  return useArriveStyle(at, from);
};
