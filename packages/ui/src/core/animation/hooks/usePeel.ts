import { useMemo } from 'react';

import { Gesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import type { Peel, PeelOptions } from '@/core/animation/peel.types';
import { cornerAtRest } from '@/core/animation/peel.utils';

/** Any sheet over any content, lifted by a corner. Not moving yet: the sheet lies flat and answers no finger. */
export const usePeel = (options: PeelOptions): Peel => {
  const rest = cornerAtRest(options);
  const x = useSharedValue(rest.x);
  const y = useSharedValue(rest.y);
  const progress = useSharedValue(0);
  const foldAngle = useSharedValue(0);
  const foldX = useSharedValue(rest.x);
  const foldY = useSharedValue(rest.y);
  const gesture = useMemo(() => Gesture.Pan().enabled(false), []);
  return {
    x,
    y,
    progress,
    foldAngle,
    foldX,
    foldY,
    gesture,
    clipStyle: {},
    frontStyle: {},
    flapStyle: {},
    toggle: () => undefined,
  };
};
