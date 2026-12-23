import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { useSharedValue } from 'react-native-reanimated';

import { type SpringShape, springTo, useAngleStyle } from '@/core/animation';
import { getNearestAngle } from '@/pickers/time/time.utils';

/** The hand's rotation: it springs the short way to a tapped number, and follows the finger without lag while dragging. */
export const useDialHand = (angle: number, dragging: RefObject<boolean>, spring: SpringShape): ViewStyle => {
  const rotation = useSharedValue(angle);
  const shown = useRef(angle);
  useEffect(() => {
    const target = getNearestAngle(shown.current, angle);
    if (target === shown.current) return;
    shown.current = target;
    if (dragging.current) rotation.set(target);
    else springTo(rotation, target, spring);
  }, [angle, dragging, rotation, spring]);
  return useAngleStyle(rotation);
};
