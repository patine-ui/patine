import { useEffect } from 'react';
import type { ViewStyle } from 'react-native';

import { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { webDeps } from '@/core/animation/feel.utils';
import { useReducedMotion } from './useReducedMotion';

/** Turns at an even pace on the UI thread, one turn every `period` ms, while `active`. Still when reducing motion. */
export const useSpinStyle = (active: boolean, period: number) => {
  const turn = useSharedValue(0);
  const turning = !useReducedMotion() && active;
  useEffect(() => {
    if (!turning) return;
    turn.set(0);
    turn.set(withRepeat(withTiming(1, { duration: period, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [period, turn, turning]);
  return useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }), webDeps([turn])) as unknown as ViewStyle;
};
