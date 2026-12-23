import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

type Transforms = Extract<NonNullable<ViewStyle['transform']>, readonly unknown[]>;

/** A view's size as a share of its own, after the view's own `transform`. */
export const useScaleStyle = (scale: SharedValue<number>, transform?: ViewStyle['transform']) => {
  const own = (Array.isArray(transform) ? transform : []) as Transforms;
  return useAnimatedStyle(() => ({ transform: [...own, { scale: scale.get() }] }), webDeps([scale, transform])) as unknown as ViewStyle;
};
