import { useLayoutEffect, useRef } from 'react';

import { DURATION } from '@/core/animation/animation.constants';
import type { AnimatedValue, AnimateToOptions } from '@/core/animation/animation.types';
import { spring, timing } from '@/core/animation/animation.utils';
import { useAnimatedValue } from './useAnimatedValue';

/** A value that starts at `target` and animates to each new `target` it's given, or jumps there with `instant`. */
export const useAnimatedTo = (
  target: number,
  { duration = DURATION.base, spring: shape, native, instant = false }: AnimateToOptions
): AnimatedValue => {
  const value = useAnimatedValue(target);
  const last = useRef(target);
  // Before paint, so a jump never shows a frame at the old value.
  useLayoutEffect(() => {
    // At rest there's nothing to run: every control in a list mounts here.
    if (last.current === target) return;
    last.current = target;
    if (instant) {
      value.setValue(target);
      return;
    }
    // Still before paint, but after this commit's views are let go: Animated detaches an unmounted view in a microtask, and a
    // first native animation started sooner would look for it.
    Promise.resolve().then(() => {
      if (last.current !== target) return;
      (shape ? spring(value, target, { shape, native }) : timing(value, target, { duration, native })).start();
    });
  }, [duration, native, instant, shape, target, value]);
  return value;
};
