import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** Turned by a value, as a clock's hand: one whole unit is `unit` degrees. */
export const useAngleStyle = (at: SharedValue<number>, unit = 1) =>
  useAnimatedStyle(() => ({ transform: [{ rotate: `${at.get() * unit}deg` }] }), webDeps([at, unit])) as unknown as ViewStyle;
