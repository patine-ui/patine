import type { ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture, SpringShape } from './animation.types';

/** A side of the row as it is on screen, whatever the reading direction: 1 its left, which shows as the row goes right, -1 its right. */
export type SwipeWay = 1 | -1;

/** For `useSwipeRow`. */
export interface SwipeRowOptions {
  enabled: boolean;
  /** How many actions wait at each side */
  left: number;
  right: number;
  /** A long swipe runs the outermost one */
  full: boolean;
  /** Points of the row each action takes when it's open */
  slot: number;
  springs: Record<'snap' | 'bounce', SpringShape>;
  scaleOf?: () => number;
  rtl: boolean;
  /** Took hold, and let go */
  onHold: (on: boolean) => void;
  /** It began to move with the hand */
  onLift: () => void;
  /** It rests open at `way`, or closed at 0 */
  onRest: (way: SwipeWay | 0) => void;
  /** Far enough to run the outermost action by letting go, or back from it */
  onArm: (armed: boolean) => void;
  /** Let go there: the row is on its way out, then out */
  onLeave: (way: SwipeWay) => void;
  onGone: (way: SwipeWay) => void;
}

/** What `useSwipeRow` makes. */
export interface SwipeRow {
  gesture: DragGesture;
  /** Where the row is, in points to the right */
  x: SharedValue<number>;
  hover: SharedValue<number>;
  held: SharedValue<number>;
  /** The outermost action over the others, 0 to 1 */
  arm: SharedValue<number>;
  /** 0 to 1: the mouse is nearer this side */
  near: Record<'left' | 'right', SharedValue<number>>;
  size: SharedValue<{ width: number; height: number }>;
  /** 1 while the row is under a hand or a mouse, or open: the lines beside it go */
  loose: SharedValue<number>;
  still: boolean;
  onSize: (size: { width: number; height: number }) => void;
  /** A mouse over the row, nearer to `way`, and close enough to press what waits there. Null once it has left */
  onPoint: (at: { way: SwipeWay | 0; close: boolean } | null) => void;
  /** Opens a side, or closes with 0 */
  go: (way: SwipeWay | 0) => void;
  frontStyle: ViewStyle;
  faceStyle: ViewStyle;
}
