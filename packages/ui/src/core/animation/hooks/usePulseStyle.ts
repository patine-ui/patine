import { useEffect } from 'react';

import { cancelAnimation, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { PULSE } from '@/core/animation/animation.constants';
import { FEEL_EASE } from '@/core/animation/feel.utils';
import { useGlowStyle } from './useGlowStyle';
import { useReducedMotion } from './useReducedMotion';

/** An opacity that breathes, for loading placeholders: `usePulse` on the UI thread. Still when reducing motion. */
export const usePulseStyle = () => {
  const at = useSharedValue(1);
  const still = useReducedMotion();
  useEffect(() => {
    at.set(1);
    if (still) return;
    at.set(withRepeat(withTiming(PULSE.min, { duration: PULSE.period / 2, easing: FEEL_EASE }), -1, true));
    return () => cancelAnimation(at);
  }, [at, still]);
  return useGlowStyle(at);
};
