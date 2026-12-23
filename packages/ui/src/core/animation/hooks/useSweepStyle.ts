import type { ViewStyle } from 'react-native';

import { useAnimatedStyle } from 'react-native-reanimated';

import { SWEEP_MS } from '@/core/animation/animation.constants';
import { webDeps } from '@/core/animation/feel.utils';
import { useDirection } from '@/core/theme/ThemeProvider';
import { startKey } from '@/core/utils/style.utils';
import { useTurning } from './useTurning';

/** A segment `share` of its track long that sweeps from before the start to past the end, over and over while `active`. */
export const useSweepStyle = (active: boolean, share: number) => {
  const turn = useTurning(active, SWEEP_MS);
  const edge = startKey(useDirection() === 'rtl');
  return useAnimatedStyle(
    () => {
      const t = turn.get();
      // Eased in and out along the way.
      const at = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
      return { [edge]: `${(at * (1 + share) - share) * 100}%` };
    },
    webDeps([turn, share, edge])
  ) as unknown as ViewStyle;
};
