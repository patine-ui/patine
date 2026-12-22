import type { Animated, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { SIGNATURE_SPRINGS, SPRING } from './animation.constants';

// React Native 0.88's types can't be named from outside the package, so a hook returning `Animated.Value` couldn't
// emit its declaration. These are the same types under names of our own.
export interface AnimatedValue extends Animated.Value {}
export interface AnimatedInterpolation<T extends string | number = number> extends Animated.AnimatedInterpolation<T> {}

export interface TimingOptions {
  duration: number;
  /** Default: `EASE_STANDARD`. `EASE_OUT` for what arrives or is let go by a finger, `EASE_IN` for what leaves. */
  easing?: (value: number) => number;
  delay?: number;
  /** Default: `USE_NATIVE_DRIVER`. Pass `false` for layout props such as `height`. */
  native?: boolean;
}

export interface SpringOptions {
  /** Default: 'glide'. See `SPRING` */
  preset?: keyof typeof SPRING;
  /**
   * How fast the value is already moving, per ms: a gesture's `vx` or `vy` as is when the value is in px, or divided by the
   * px one unit stands for. Default: 0
   */
  velocity?: number;
  /** Stop on arriving instead of overshooting, where going past would show a gap. Default: false */
  clamp?: boolean;
  /** Sets the spring by hand with `speed`, instead of `preset`. Prefer a preset. */
  bounciness?: number;
  speed?: number;
  delay?: number;
  /** Default: `USE_NATIVE_DRIVER` */
  native?: boolean;
}

export interface PresenceOptions {
  visible: boolean;
  /** Exit duration, and the entry duration unless `enterDuration` is set. */
  duration: number;
  enterDuration?: number;
  /** Default: the native driver wherever it exists. Off for layout props such as `height`, which it can't animate. */
  native?: boolean;
  onShown?: () => void;
  onHidden?: () => void;
}

export interface Presence {
  /** Stays true until the exit animation finishes, so the content can animate out before it unmounts. */
  mounted: boolean;
  /** 0 hidden → 1 shown. */
  progress: Animated.Value;
}

export interface AnimateToOptions {
  duration: number;
  /** Jump to the target instead of animating, e.g. when a list re-renders in its new order. Default: false */
  instant?: boolean;
  /** Default: `USE_NATIVE_DRIVER`. Pass `false` for layout props such as `height` or `left`. */
  native?: boolean;
}

export interface PulseOptions {
  /** Pulse while true. Default: true */
  active?: boolean;
  /** How far it dims. Default: `PULSE.min` */
  min?: number;
  /** One dim-and-back, in ms. Default: `PULSE.period` */
  period?: number;
}

export type SpringName = keyof typeof SIGNATURE_SPRINGS;

/** A spring as Reanimated takes it. */
export interface SpringShape {
  mass: number;
  stiffness: number;
  damping: number;
}

/** What `usePressFeel` answers with. Every value runs from 0 (at rest) to 1. */
export interface PressFeel {
  /** Under a mouse. A finger never sets it, so nothing stays lit after a tap */
  hover: SharedValue<number>;
  /** Held down */
  held: SharedValue<number>;
  /** Spread on the pressable, through `withFeel` when the caller has handlers of its own */
  handlers: Record<FeelEvent, () => void>;
}

export type FeelEvent = 'onHoverIn' | 'onHoverOut' | 'onPressIn' | 'onPressOut';

export interface LiftOptions {
  /** How many points it rises under a mouse. Default: 0 */
  rise?: number;
  /** How much it grows under a mouse, as a share of its size. Default: 0 */
  lift?: number;
  /** How much it gives while held, as a share of its size. Default: 0 */
  give?: number;
  /** The view's own transform, kept before the feel's */
  transform?: ViewStyle['transform'];
}

export interface SlideOptions {
  /** Where it rests, in points, at 0 and at 1 */
  from: number;
  to: number;
  /** Its scale at 0; 1 at 1. Default: 1 */
  scaleFrom?: number;
  /** How far it leans toward the other side under a mouse, in points */
  lean: number;
  /** How much it stretches along its path while held, as a share of its size */
  stretch: number;
}
