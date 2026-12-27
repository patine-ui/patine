import { useMemo } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import type { Ink } from '@/core/animation/ink.utils';
import { useOrbitClock } from './useOrbitClock';

/** One stroke of ink: `at` long from the start, or on the shared clock while `following`. */
export const useInk = ({ at, reach, following }: { at: number; reach: number; following: boolean }): Ink => {
  const clock = useOrbitClock(following);
  const follow = useSharedValue(following ? 1 : 0);
  const head = useSharedValue(following ? 0 : at);
  const len = useSharedValue(following ? 0 : at);
  const wind = useSharedValue(0);
  return useMemo(
    () => ({
      clock,
      follow,
      head,
      len,
      wind,
      reach,
    }),
    [clock, follow, head, len, wind, reach]
  );
};
