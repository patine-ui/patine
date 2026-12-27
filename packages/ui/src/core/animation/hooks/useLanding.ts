import { useEffect, useRef } from 'react';
import type { ViewStyle } from 'react-native';

import { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { DURATION, LEAVE_CURVE, STANDARD_CURVE } from '@/core/animation/animation.constants';
import type { LandingOptions } from '@/core/animation/animation.types';
import { webDeps } from '@/core/animation/feel.utils';
import { easeAfter } from '@/core/animation/ink.utils';
import { isReducedMotion } from '@/core/animation/motion.utils';

/** The size a mass comes from and goes to, as a share of its own. */
const FAR = 0.4;
/** How soon it's solid, in ms: well before it has landed. */
const SOLID_MS = 80;

/** Something with mass landing in its place when `on` turns true, after `delay` ms, and leaving when it's off. */
export const useLanding = (on: boolean, { spring, delay = 0, settled = false }: LandingOptions) => {
  const there = on && settled;
  const opacity = useSharedValue(there ? 1 : 0);
  const scale = useSharedValue(there ? 1 : FAR);
  const last = useRef(there);
  // biome-ignore lint/correctness/useExhaustiveDependencies: it moves when `on` changes, the way it's told to go then.
  useEffect(() => {
    if (last.current === on) return;
    last.current = on;
    if (isReducedMotion()) {
      opacity.set(on ? 1 : 0);
      scale.set(on ? 1 : FAR);
    } else if (on) {
      opacity.set(easeAfter(delay, 1, SOLID_MS, STANDARD_CURVE));
      scale.set(withDelay(delay, withSpring(1, spring)));
    } else {
      opacity.set(easeAfter(0, 0, DURATION.fast, LEAVE_CURVE));
      scale.set(easeAfter(0, FAR, DURATION.fast, LEAVE_CURVE));
    }
  }, [on, opacity, scale]);
  return useAnimatedStyle(
    () => ({
      opacity: opacity.get(),
      transform: [{ scale: scale.get() }],
    }),
    webDeps([opacity, scale])
  ) as unknown as ViewStyle;
};
