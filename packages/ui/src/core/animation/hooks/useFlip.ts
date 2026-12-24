import { useMemo } from 'react';

import { Gesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import type { Flip, FlipOptions } from '@/core/animation/flip.types';
import { lowerFace } from '@/core/animation/flip.utils';

/** Anything that turns over to the next: a line, a number, a card. Not moving yet: it rests on `index` and answers no finger. */
export const useFlip = ({ index }: FlipOptions): Flip => {
  const at = useSharedValue(index);
  const held = useSharedValue(false);
  const gesture = useMemo(() => Gesture.Pan().enabled(false), []);
  return {
    at,
    lower: lowerFace(index),
    held,
    gesture,
    flapStyle: {},
    frontStyle: {},
    backStyle: {},
    shadeFallingStyle: {},
    shadeLandingStyle: {},
    flipTo: () => undefined,
  };
};
