import type { ReactNode, RefObject } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from './animation.types';

/** For `useFan`. Every angle is in degrees, clockwise from straight up; right to left they are mirrored. */
export interface FanOptions {
  count: number;
  open: boolean;
  /** The point every item turns about, in the `FanView`'s own points from its top left */
  pivot: { x: number; y: number };
  /** Degrees from the first to the last, at most. Default 78 */
  spread?: number;
  /** Degrees between two, at most. Default 22 */
  step?: number;
  /** The first one's angle. Default -12 */
  start?: number;
  /** How far an item's leading edge is from the pivot: with it a finger finds the item it sees. Default 0 */
  edge?: number;
  /** Each one's angle while the fan is shut. Default: all straight */
  rests?: readonly number[];
  /** Degrees each hangs off its place, shut and fanned. Default: none does */
  hangs?: readonly number[];
  /** Only the first so many can be pulled free. Default: all */
  pullable?: number;
  /** Points of finger before one slips free. Default 48 */
  pullAt?: number;
  /** How much of the finger it gives before that. Default 0.45 */
  resist?: number;
  rtl: boolean;
  onOpenChange?: (open: boolean) => void;
  /** A finger came down on it, or left it */
  onHold?: (held: boolean) => void;
  onSlip?: (index: number) => void;
  /** It was let go before it slipped, and goes back */
  onReturn?: (index: number) => void;
  /** It was let go free: it is gone */
  onPull?: (index: number) => void;
  /** For items that aren't buttons of their own */
  onTap?: (index: number) => void;
}

/** Where the items stand, as plain numbers. */
export interface FanLayout {
  count: number;
  open: boolean;
  start: number;
  /** Degrees between two, worked out for this many */
  step: number;
  edge: number;
  rests?: readonly number[];
  hangs?: readonly number[];
  pullable: number;
  pullAt: number;
  resist: number;
  pivot: { x: number; y: number };
  /** 1, or -1 right to left */
  sign: number;
  /** Reduce motion: a straight row, and nothing turns */
  still: boolean;
}

/** Where the items were last sent: each goes there by itself, a beat after the one before it. */
export interface FanGoal {
  to: number;
  /** The finger's, per ms */
  velocity?: number;
  /** Milliseconds between two items */
  stagger: number;
}

/** What `useFan` makes, for a `FanView` and its items. */
export interface Fan {
  /** 0 shut, 1 fanned */
  open: SharedValue<number>;
  /** The one being pulled, or -1 */
  pulled: SharedValue<number>;
  pullX: SharedValue<number>;
  pullY: SharedValue<number>;
  /** How far the hold is strained, 0 to 1: a clip leans by it */
  strain: SharedValue<number>;
  /** One for the whole fan; it works out which card by angle */
  gesture: DragGesture;
  /** Parts a shut fan by so many degrees in all, for a mouse over it. 0 puts it back */
  peek: (degrees: number) => void;
  /** Lets one go without a finger, for a button or a key that removes it: it leaves as a pulled one does, and `onPull` follows */
  drop: (index: number) => void;
  layout: FanLayout;
  goal: SharedValue<FanGoal>;
  /** A finger is fanning it */
  held: SharedValue<boolean>;
  /** How open it was as the finger took it */
  base: SharedValue<number>;
  /** The jump from the hold to the finger as one slips, and how much of it is left, 1 to 0 */
  slackX: SharedValue<number>;
  slackY: SharedValue<number>;
  slack: SharedValue<number>;
  /** How far the one let go has faded, 0 to 1 */
  gone: SharedValue<number>;
  /** Filled by the `FanView`: keeps the end of a drag from being a press on the web */
  click: RefObject<{ hold: () => void; release: () => void } | null>;
}

export interface FanViewProps {
  fan: Fan;
  /** Make it as large as the open fan reaches: only the items in it take touches, never the room between them */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

export interface FanItemProps {
  fan: Fan;
  index: number;
  /** Placed inside the `FanView`'s own box, which the item fills */
  children: ReactNode;
}
