import { useEffect } from 'react';

import { cancelAnimation, Easing, makeMutable, type SharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { ORBIT_MS } from '@/core/animation/animation.constants';
import { useReducedMotion } from './useReducedMotion';

/** It runs on this long after the last one leaves, in ms, while that one draws its trail in and fades. */
const LINGER_MS = 300;

let clock: SharedValue<number> | undefined;
let running = 0;

/** Made with the first one that asks, not as the file is read. */
const theClock = () => {
  clock ??= makeMutable(0);
  return clock;
};

const start = () => {
  running += 1;
  if (running > 1) return;
  const at = theClock();
  at.set(0);
  at.set(withRepeat(withTiming(1, { duration: ORBIT_MS, easing: Easing.linear }), -1));
};

const leave = () => {
  running -= 1;
  if (running === 0) cancelAnimation(theClock());
};

/**
 * The one clock every spinner and unknown amount on the screen reads, 0 to 1 a lap, so they swing in step and the screen runs one
 * animation however many there are. It runs while anyone is `active`, and never with reduce motion.
 */
export const useOrbitClock = (active: boolean): SharedValue<number> => {
  const on = !useReducedMotion() && active;
  useEffect(() => {
    if (!on) return;
    start();
    return () => {
      setTimeout(leave, LINGER_MS);
    };
  }, [on]);
  return theClock();
};
