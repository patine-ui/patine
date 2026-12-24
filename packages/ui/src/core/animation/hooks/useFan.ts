import { useMemo } from 'react';
import type { ViewStyle } from 'react-native';

import { Gesture } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

import type { Fan, FanOptions } from '@/core/animation/fan.types';

const STILL: ViewStyle = {};

/** Any cards pinned at one point: fan them, pull one free against a hold. Not moving yet: it is shut and answers no finger. */
export const useFan = (_options: FanOptions): Fan => {
  const open = useSharedValue(0);
  const pulled = useSharedValue(-1);
  const pullX = useSharedValue(0);
  const pullY = useSharedValue(0);
  const strain = useSharedValue(0);
  const gesture = useMemo(() => Gesture.Pan().enabled(false), []);
  return {
    open,
    pulled,
    pullX,
    pullY,
    strain,
    gesture,
  };
};

/** Where one item of a fan is. Not moving yet: in its place. */
export const useFanItem = (_fan: Fan, _index: number): ViewStyle => STILL;
