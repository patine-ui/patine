import { useState } from 'react';
import { Animated } from 'react-native';

import type { AnimatedValue } from '@/core/animation/animation.types';

/** One `Animated.Value` for the component's lifetime. React Native has this built in, but react-native-web doesn't export it. */
export const useAnimatedValue = (initial: number): AnimatedValue => useState(() => new Animated.Value(initial))[0];
