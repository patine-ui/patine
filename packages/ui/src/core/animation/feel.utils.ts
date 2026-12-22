import { type SharedValue, withSpring } from 'react-native-reanimated';

import { IS_WEB } from '@/core/core.constants';
import type { FeelEvent, PressFeel, SpringShape } from './animation.types';
import { isReducedMotion } from './motion.utils';

/** Springs a value to `target` from wherever it is, keeping its speed, or jumps there with reduce motion. */
export const springTo = (value: SharedValue<number>, target: number, spring: SpringShape) =>
  value.set(isReducedMotion() ? target : withSpring(target, spring));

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
