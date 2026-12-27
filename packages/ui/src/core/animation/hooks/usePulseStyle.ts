import { useEffect } from 'react';

import { cancelAnimation, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { DURATION, PULSE } from '@/core/animation/animation.constants';
import type { PulseStyleOptions } from '@/core/animation/animation.types';
import { easeTo, FEEL_EASE } from '@/core/animation/feel.utils';
import { useGlowStyle } from './useGlowStyle';
import { useReducedMotion } from './useReducedMotion';

/** An opacity that breathes, for a loading placeholder or a bar nobody has heard from: `usePulse` on the UI thread. Still when reducing motion. */
export const usePulseStyle = ({ active = true, min = PULSE.min, still = 1 }: PulseStyleOptions = {}) => {
  const at = useSharedValue(1);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) at.set(still);
    if (reduced || !active) return;
    at.set(withRepeat(withTiming(min, { duration: PULSE.period / 2, easing: FEEL_EASE }), -1, true));
    return () => {
      cancelAnimation(at);
      easeTo(at, 1, { duration: DURATION.fast });
    };
  }, [active, at, min, reduced, still]);
  return useGlowStyle(at);
};
