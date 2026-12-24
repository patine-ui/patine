import { cancelAnimation, Easing, runOnJS, runOnUI, type SharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';

import { IS_WEB } from '@/core/core.constants';
import { STANDARD_CURVE } from './animation.constants';
import type { FeelEvent, PressFeel, SettleOptions, SpringShape } from './animation.types';
import { isReducedMotion } from './motion.utils';

/**
 * Lets a value go toward `target` on the UI thread, at the speed a finger left it with. Callable from a gesture as well as from
 * JS, so `still` (reduce motion, where it jumps) is handed in.
 */
export const settle = (
  value: SharedValue<number>,
  target: number,
  spring: SpringShape,
  { velocity, clamp = false, delay = 0, still = false, onEnd }: SettleOptions = {}
) => {
  'worklet';
  if (still) {
    value.set(target);
    if (onEnd) runOnJS(onEnd)();
    return;
  }
  // Without `velocity` it keeps the speed it has, so only a finger's own speed is passed on.
  const shape = velocity === undefined ? spring : { ...spring, velocity: velocity * 1000 };
  const move = withSpring(target, { ...shape, overshootClamping: clamp }, (finished) => {
    'worklet';
    if (finished && onEnd) runOnJS(onEnd)();
  });
  value.set(delay > 0 ? withDelay(delay, move) : move);
};

/** Too little to see, in points. */
const KICK_START = 0.01;

/**
 * Knocks a value away from 0 at `speed` points per ms, for the spring to bring back. It starts a hair off, on the far side: Reanimated
 * skips a spring that is already at its target, and drops a speed that leads away from it.
 */
export const kick = (value: SharedValue<number>, speed: number, spring: SpringShape) => {
  'worklet';
  value.set(speed > 0 ? -KICK_START : KICK_START);
  settle(value, 0, spring, { velocity: speed });
};

/** `EASE_STANDARD` for the UI thread, which can't run React Native's own. */
export const FEEL_EASE = Easing.bezier(...STANDARD_CURVE);

/** Eases a value to `target` over `duration` ms, or jumps there with reduce motion: `timing` on the UI thread. */
export const easeTo = (value: SharedValue<number>, target: number, { duration, delay = 0 }: { duration: number; delay?: number }) => {
  const move = withTiming(target, { duration: isReducedMotion() ? 0 : duration, easing: FEEL_EASE });
  value.set(delay > 0 ? withDelay(delay, move) : move);
};

/** Springs a value to `target` from wherever it is, keeping its speed, or jumps there with reduce motion. */
export const springTo = (value: SharedValue<number>, target: number, spring: SpringShape, options?: Omit<SettleOptions, 'still'>) =>
  settle(value, target, spring, { ...options, still: isReducedMotion() });

/** Stops a value where it is, for a finger that catches it, and says where that was. */
export const holdAt = (value: SharedValue<number>) => {
  'worklet';
  cancelAnimation(value);
  return value.get();
};

/** Runs a JS function from a gesture. */
export const onJS = <A extends unknown[]>(fn: (...args: A) => void) => {
  'worklet';
  return runOnJS(fn) as (...args: A) => void;
};

/** Runs a worklet that reads values and sets them in one step, on the thread they live on. A browser has one thread, so it runs at once. */
export const onUI = <A extends unknown[]>(fn: (...args: A) => void): ((...args: A) => void) => (IS_WEB ? fn : runOnUI(fn));

/**
 * The dependency list of a Reanimated hook. A bundler without the worklets plugin (Vite, webpack) needs it to know what a
 * style reads; a phone works that out by itself and warns when it's handed one.
 */
export const webDeps = (deps: unknown[]) => (IS_WEB ? deps : undefined);

type FeelHandlers = { [K in FeelEvent]?: ((event: never) => void) | null };

/** The feel's handlers, each running the caller's own after it. */
export const withFeel = <T extends FeelHandlers>(feel: PressFeel, own: T): Required<Pick<T, FeelEvent>> => {
  const both = (name: FeelEvent) => (event: never) => {
    feel.handlers[name]();
    own[name]?.(event);
  };
  return {
    onHoverIn: both('onHoverIn'),
    onHoverOut: both('onHoverOut'),
    onPressIn: both('onPressIn'),
    onPressOut: both('onPressOut'),
  } as Required<Pick<T, FeelEvent>>;
};
