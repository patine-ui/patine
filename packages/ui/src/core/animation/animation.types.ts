import type { Animated, ViewStyle } from 'react-native';

import type { Gesture, GestureStateChangeEvent, PanGestureHandlerEventPayload } from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';

import type { SIGNATURE_SPRINGS, SPRING } from './animation.constants';
import type { Ink } from './ink.utils';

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
  /** One of the theme's `motion.springs`, instead of a preset, so an app's own feel reaches here too */
  shape?: SpringShape;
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
  /** How long it takes. Not needed with `spring` */
  duration?: number;
  /** Go on one of the theme's springs instead */
  spring?: SpringShape;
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

export interface SettleOptions {
  /** A finger's speed, per ms. Default: the speed the value already has */
  velocity?: number;
  /** Stop on arriving instead of going past. Default: false */
  clamp?: boolean;
  /** How long it waits before it goes, in ms. Default: 0 */
  delay?: number;
  /** Jump instead: reduce motion is on. Default: false */
  still?: boolean;
  /** Runs on the JS thread once it arrives, and not when something else moves it first */
  onEnd?: () => void;
}

export interface SpringPresenceOptions {
  visible: boolean;
  spring: SpringShape;
  /** Move in when it's there from the first draw too. Default: true */
  appear?: boolean;
  onShown?: () => void;
  onHidden?: () => void;
}

export interface SpringPresence {
  /** Stays true until it has left, so the content can move out before it unmounts */
  mounted: boolean;
  /** 0 hidden → 1 shown, a touch past it as the spring settles */
  progress: SharedValue<number>;
}

export interface ArriveOptions {
  /** Where it comes from, in points off its place. Default: 0 */
  x?: number;
  y?: number;
  /** The size it grows from, as a share of its own. Default: 1 */
  scaleFrom?: number;
  /** Stop at its place, for a panel against the window's edge, where going past would show a gap. Default: false */
  tight?: boolean;
  /** A sideways drag, added to it */
  drag?: SharedValue<number>;
}

export interface SheetMotionOptions {
  /** 0 off the screen → 1 in place */
  progress: SharedValue<number>;
  /** How far below its place it starts, in points */
  distance: number;
  /** How far a finger or a stop pushes it down from its place; negative when it's pulled above it */
  y: SharedValue<number>;
  /** The backdrop: full with the sheet at `top` or above, `strength` at `low`, gone at `bottom` */
  dim: { top: number; low: number; bottom: number; strength: number };
  /** The footer stays at the window's edge until the sheet is this far down, then leaves with it. Default: 0 */
  hold?: number;
}

/** What `useDragGesture` makes, for a `DragArea`. */
export type DragGesture = ReturnType<(typeof Gesture)['Pan']>;

export type GrabEvent = GestureStateChangeEvent<PanGestureHandlerEventPayload>;

/** A finger's drag, in layout points and points per ms. Every callback is a worklet. */
export interface DragGestureOptions {
  axis: 'x' | 'y';
  enabled: boolean;
  /** How far a finger goes before it's a drag and not a tap */
  slop: number;
  /**
   * What starts it. 'slop' (default): moving along the axis. 'hold': a finger that waits `SOFT.hold` ms, so a scroll goes by. 'mouse':
   * as 'slop', for a mouse alone, whatever else it does. 'touch': the touch itself
   */
  start?: 'slop' | 'hold' | 'mouse' | 'touch';
  /** Touch down, `at` points from the view's left or top edge: stop what is moving */
  onGrab: (at: number, event: GrabEvent) => void;
  /** The drag starts */
  onLift?: () => void;
  /** `at` is where the finger is, `at` points from the view's left or top edge as in `onGrab` */
  onMove: (distance: number, at: number) => void;
  /** Let go where it was put down, just before `onRelease`. Not called when a scroll took the finger */
  onTap?: () => void;
  /** Let go, always after `onGrab`. `moved` is false for a tap, `taken` true when something else took the finger away */
  onRelease: (distance: number, speed: number, moved: boolean, taken: boolean) => void;
  /** The web's: layout points per screen pixel, inside a zoomed region */
  scaleOf?: () => number;
  /** A phone's, with 'slop': whether a finger that lands `x` points from the screen's left edge is somebody else's. A worklet */
  isTaken?: (x: number) => boolean;
}

/** For `useSidePanel`. */
export interface SidePanelOptions {
  open: boolean;
  /** The panel's width, in points: how far it travels */
  width: number;
  /** The side it comes from: -1 the left, 1 the right */
  from: 1 | -1;
  spring: SpringShape;
  /** How strong the scrim gets, from 0 to 1. Default: 1 */
  dim?: number;
  /** Whether a finger can drag it shut */
  draggable: boolean;
  /** A finger let go of it on its way out */
  onClose: () => void;
  /** It is seen to stand in its place */
  onShown?: () => void;
}

/** For `useRideStyle`. */
export interface RideOptions {
  /** How far it goes, in points */
  span: number;
  rtl: boolean;
  hover?: SharedValue<number>;
  held?: SharedValue<number>;
  /** How much it grows under a mouse and while held, as a share of its size */
  grow?: { hover: number; held: number };
}

/** For `usePagePosition`. */
export interface PagePositionOptions {
  /** How many pages there are */
  count: number;
  /** How many slides are laid out: more than `count` in a loop */
  total: number;
  /** From one slide to the next, in points */
  step: number;
  /** The first slide's offset */
  start: number;
  /** 1 when offsets grow from the first slide on, -1 when they shrink */
  sign: 1 | -1;
}

/** For `useSpotStyle`. */
export interface SpotOptions extends Pick<RideOptions, 'hover' | 'held' | 'grow'> {
  /** How far down, 0 to 1, on a pad */
  y?: SharedValue<number>;
}

/** For `useBreathStyle`, as shares of the loop. */
export interface BreathOptions {
  /** When it's brightest */
  peak: number;
  /** How long before and after that it starts and stops */
  reach: number;
  /** How dim it rests */
  min: number;
}

/** For `useStretchStyle`. */
export interface StretchOptions extends Pick<RideOptions, 'rtl'> {
  start: number;
  end: number;
  spring: SpringShape;
}

/** For `useRevealStyles`, in points. */
export interface RevealOptions {
  from: number;
  to: number;
  offset: number;
}

/** For `useSpanStyle`. */
export interface SpanOptions extends Pick<RideOptions, 'span' | 'rtl'> {
  /** Where it starts. Default: the track's own start */
  from?: SharedValue<number>;
  /** How far in from the track's ends 0 and 1 are */
  inset: number;
}

/** For `useZoomStyle`: a picture's zoom and pan, and how far a finger has pulled it from its place, in points. */
export interface ZoomStyleOptions {
  scale: SharedValue<number>;
  x: SharedValue<number>;
  y: SharedValue<number>;
  pulled: SharedValue<number>;
  /** Pulled this far, it's `small` */
  reach: number;
  small: number;
}

/** For `useItemPresence`. */
export interface ItemPresenceOptions {
  /** Added after the list was first drawn */
  fresh: boolean;
  leaving: boolean;
  /** The row's gap, which goes with it */
  gap: number;
  spring: SpringShape;
  onGone: () => void;
}

/** For `useBlockPresence`. */
export interface BlockPresenceOptions extends Pick<SpringPresenceOptions, 'visible' | 'spring' | 'appear'> {
  /** The view's own bottom margin, which closes with it */
  margin: number;
}

/** The members of a scroll view's element that `useScrollDrag` needs; the library is typed without the DOM. */
export interface ScrollElement {
  scrollLeft: number;
  scrollTop: number;
  style: Record<string, string>;
  parentElement?: ScrollElement | null;
  setPointerCapture: (pointerId: number) => void;
  toggleAttribute: (name: string, on: boolean) => void;
  addEventListener: (type: string, listener: (event: ScrollPointerEvent) => void, capture?: boolean) => void;
  removeEventListener: (type: string, listener: (event: ScrollPointerEvent) => void, capture?: boolean) => void;
}

export interface ScrollPointerEvent {
  pointerId: number;
  pointerType: string;
  button: number;
  buttons: number;
  clientX: number;
  clientY: number;
  /** Of a wheel */
  deltaX?: number;
  deltaY?: number;
  target: unknown;
  preventDefault: () => void;
  stopPropagation: () => void;
}

/** A trackpad's swipe as its wheel events tell it: when the last came, how far it went, and the most any has gone. */
export interface WheelSwipe {
  time: number;
  by: number;
  peak: number;
}

/** For `useScrollDrag`. */
export interface ScrollDragOptions {
  /** On the web only: elsewhere a scroll view already follows the finger */
  enabled: boolean;
  /** Let the mouse drag it. `glideTo` works either way */
  draggable: boolean;
  horizontal: boolean;
  /** The scroll view's element */
  getElement: () => ScrollElement | null | undefined;
  /** The offsets a drag, a finger's swipe or a trackpad's that began at `from` can't leave. Default: the whole of it */
  within?: (from: number) => readonly [least: number, most: number];
  /** Let go at `offset`, moving at `speed` points per ms, of a drag that began at `from`: returns the offset to come to rest at */
  onRelease: (offset: number, speed: number, from: number) => number;
}

export interface ScrollDrag {
  /** Whether the mouse has it now */
  isHeld: () => boolean;
  /** Springs to an offset from wherever it is */
  glideTo: (offset: number) => void;
  /** Ends a glide where it is and lets CSS snap again, before a jump */
  stop: () => void;
}

/** An item of a row as a marker sees it: where it starts, and how long it is. */
export interface Slot {
  start: number;
  length: number;
}

/** What a ring of ink is doing. See `useInkRing`. */
export type InkRingState = 'off' | 'orbit' | 'closed' | 'drained' | 'value' | 'held';

export interface InkRingOptions {
  /** Across, and how thick its stroke is, in points */
  size: number;
  stroke: number;
  /** The theme's. `value` is the one an amount moves on, in place of `heavy` */
  springs: Record<'snap' | 'heavy', SpringShape> & { value?: SpringShape };
  /** How much of the ring `value` fills, 0 to 1 */
  at?: number;
  /** How long closing or draining takes, in ms */
  duration?: number;
  /** How long it waits before it closes or goes under what lands on it, in ms */
  delay?: number;
  /** It comes and goes on its orbit, at its own size, where the orbit itself stays drawn */
  dissolves?: boolean;
  /** It mounts closed: drawn so, still */
  settled?: boolean;
}

/** What `useInkRing` drives an `InkRing` with. */
export interface InkRing {
  ink: Ink;
  /** 0 on its orbit → 1 fallen to the middle */
  drop: SharedValue<number>;
  rotor: ViewStyle;
  right: ViewStyle;
  left: ViewStyle;
  /** Swells it a touch, once, as something lands */
  knock: () => void;
}

/** For `useLanding`. */
export interface LandingOptions {
  spring: SpringShape;
  /** How long it waits before it lands, in ms. Default: 0 */
  delay?: number;
  /** One that mounts on is there already, still. Default: false */
  settled?: boolean;
}

/** What ink on a track is doing. See `useInkTrack`. */
export type InkTrackState = 'known' | 'unknown' | 'held';

export interface InkTrackOptions {
  /** What an amount moves on; it stops on arriving, whatever the spring */
  spring: SpringShape;
  /** The theme's, for the trail to pay out on */
  heavy: SpringShape;
  rtl: boolean;
}

/** For `useTick`. */
export interface TickOptions {
  /** How much a tick swells it, as a share of its size. Default: 0.05 */
  swell?: number;
  /** Swell its height alone. Default: 'both' */
  axis?: 'both' | 'y';
  /** From `useShakeOffset`, for a view that is shaken too: one view takes one animated transform */
  shake?: SharedValue<number>;
}

/** For `usePulseStyle`. */
export interface PulseStyleOptions {
  /** Breathe while true, and come back up when it's over. Default: true */
  active?: boolean;
  /** How far it dims. Default: `PULSE.min` */
  min?: number;
  /** What it rests at instead when reducing motion. Default: 1 */
  still?: number;
}

export interface RollOptions {
  /** The digit to show, 0 to 9 */
  digit: number;
  /** Whether the number went up, which is the way the wheel turns */
  up: boolean;
  /** It turns as a higher wheel does, only as the carry comes */
  carry: boolean;
  /** It was not in the number before */
  fresh: boolean;
  /** It is no longer in the number */
  leaving: boolean;
  /** One line's height, in points */
  height: number;
  spring: SpringShape;
  onGone?: () => void;
}
