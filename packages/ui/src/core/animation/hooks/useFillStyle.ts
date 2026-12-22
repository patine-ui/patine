import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** The filled part of a bar whose length isn't known: `at`, 0 to 1, as a share of its track. */
export const useFillStyle = (at: SharedValue<number>) =>
  useAnimatedStyle(() => ({ width: `${Math.min(1, Math.max(0, at.get())) * 100}%` }), webDeps([at])) as unknown as ViewStyle;
