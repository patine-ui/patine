import { useEffect } from 'react';

import { cancelAnimation, Easing, type SharedValue, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useReducedMotion } from './useReducedMotion';

/** A value going round 0 → 1 at an even pace on the UI thread, once every `period` ms, while `active`. Rests at 0 when reducing motion. */
export const useTurning = (active: boolean, period: number): SharedValue<number> => {
  const turn = useSharedValue(0);
  const turning = !useReducedMotion() && active;
  useEffect(() => {
    if (!turning) return;
    turn.set(0);
    turn.set(withRepeat(withTiming(1, { duration: period, easing: Easing.linear }), -1));
    return () => cancelAnimation(turn);
  }, [period, turn, turning]);
  return turn;
};
