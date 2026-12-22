import type { ViewStyle } from 'react-native';

import { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';

/** One stretch of a line a value travels along: empty while `at` is before `from`, full once it's past `to`. */
export const useReachStyle = (at: SharedValue<number>, from: number, to: number, length: 'width' | 'height') =>
  useAnimatedStyle(
    () => ({ [length]: `${Math.min(1, Math.max(0, (at.get() - from) / (to - from))) * 100}%` }),
    webDeps([at, from, to, length])
  ) as unknown as ViewStyle;
