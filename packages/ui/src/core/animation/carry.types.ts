import type { HostInstance, ScrollViewInstance, ViewStyle } from 'react-native';

import type { Gesture } from 'react-native-gesture-handler';
import type { AnimatedRef, SharedValue } from 'react-native-reanimated';

import type { DragGesture, SpringShape } from './animation.types';

/** Where a row stands in its list, in points. */
export interface RowLayout {
  y: number;
  height: number;
}

export type CarryPhase = 'idle' | 'held' | 'carry' | 'landing';

/** For `useCarry`. */
export interface CarryOptions {
  /** The rows in the order they stand */
  keys: readonly string[];
  /** The rows that stay where they are, though they make way */
  locked: readonly boolean[];
  /** The room above the first row, and between two */
  start: number;
  gap: number;
  springs: Record<'snap' | 'bounce' | 'heavy', SpringShape>;
  /** The row the keyboard holds */
  grabbed: string | null;
  /** A row left the list for the hand */
  onLift: (index: number) => void;
  /** It would land at `to` now */
  onPass: (to: number) => void;
  /** It goes back to where it was: nothing will change */
  onReturn: () => void;
  /** It touched down. `back`: where it was, as it was taken away */
  onLand: (from: number, to: number, back: boolean) => void;
  /** A hand closed on a row, or let go of it */
  onHold: (on: boolean) => void;
}

/** What a row hands its list, to be moved by it. */
export interface CarriedRow {
  /** Its own small moves: a knock, or the way from its old place to its new one */
  y: SharedValue<number>;
  up: SharedValue<number>;
  thud: SharedValue<number>;
}

/** What `useCarry` makes, for the rows of its list. */
export interface Carry {
  phase: SharedValue<CarryPhase>;
  /** The row in the air, until it has landed */
  carried: SharedValue<string | null>;
  from: SharedValue<number>;
  to: SharedValue<number>;
  /** How far the hand has it from its own place */
  offset: SharedValue<number>;
  /** How far its free end trails, in points, and how much its speed draws it out, 0 to 1 */
  tilt: SharedValue<number>;
  stretch: SharedValue<number>;
  /** It is on its way back to where it was */
  back: SharedValue<boolean>;
  layouts: SharedValue<readonly RowLayout[]>;
  /** The row under the mouse, by its place; -1 none */
  over: SharedValue<number>;
  /** The row the keyboard holds, by its place; -1 none */
  kept: SharedValue<number>;
  still: boolean;
  springs: CarryOptions['springs'];
  register: (key: string, row: CarriedRow) => () => void;
  measured: (key: string, height: number) => void;
  /** The hand closes and opens again, with no render */
  onHold: (on: boolean) => void;
  /** For the gestures: the row leaves the list, held `x` and `y` of the way across and down it */
  lift: (key: string, index: number, x: number, y: number) => void;
  move: (distance: number) => void;
  drop: (speed: number, back: boolean) => void;
}

/** For the list itself. */
export interface CarryList {
  carry: Carry;
  scrollRef: AnimatedRef<ScrollViewInstance>;
  onScroll: (y: number) => void;
  onRoom: (room: { content?: number; viewport?: number }) => void;
  /** A mouse over the list, `y` points into its window; null once it has left */
  onPoint: (y: number | null) => void;
  /** Puts what is in the air back. False when nothing is */
  cancel: () => boolean;
  /** The row at `from` is about to stand at `to`: on the next render the rows travel there instead of jumping */
  travel: (from: number, to: number) => void;
  /** The space the carried row left, for a view at the top of the list */
  slotStyle: ViewStyle;
}

/** For `useCarriedRow`. */
export interface CarriedRowOptions {
  id: string;
  index: number;
  count: number;
  /** It can be taken: neither locked nor switched off */
  free: boolean;
  /** The whole row can be taken, not only its grip */
  whole: boolean;
  /** The keyboard has it */
  grabbed: boolean;
}

/** What `useCarriedRow` makes. */
export interface CarriedRowMotion {
  ref: AnimatedRef<HostInstance>;
  gesture: ReturnType<typeof Gesture.Race>;
  gripGesture: DragGesture;
  /** 0 to 1: under a mouse, in the hand, off the list, and its line showing */
  hover: SharedValue<number>;
  held: SharedValue<number>;
  up: SharedValue<number>;
  line: SharedValue<number>;
  onSize: (size: { width: number; height: number }) => void;
  bodyStyle: ViewStyle;
  /** The line moves with its row, and isn't dented by it */
  lineStyle: ViewStyle;
}
