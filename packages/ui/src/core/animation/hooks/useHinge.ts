import { useMemo } from 'react';

import { Gesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import type { Hinge, HingeOptions } from '@/core/animation/hinge.types';

/** Any cover over any control, on a hinge, with weight. Not moving yet: it is shut and answers no finger. */
export const useHinge = (_options: HingeOptions): Hinge => {
  const at = useSharedValue(0);
  const left = useSharedValue(1);
  const gesture = useMemo(() => Gesture.Pan().enabled(false), []);
  return {
    at,
    left,
    gesture,
    coverStyle: {},
    shadeStyle: {},
    castStyle: {},
    open: () => undefined,
    close: () => undefined,
  };
};
