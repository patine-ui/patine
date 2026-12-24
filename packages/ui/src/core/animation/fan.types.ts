import type { ReactNode } from 'react';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from './animation.types';

/** For `useFan`. */
export interface FanOptions {
  count: number;
  open: boolean;
  /** Degrees from the first to the last, at most. Default 78 */
  spread?: number;
  /** Degrees between two, at most. Default 22 */
  step?: number;
  /** The first one's angle. Default -12 */
  start?: number;
  /** Points of finger before one slips free. Default 48 */
  pullAt?: number;
  /** How much of the finger it gives before that. Default 0.45 */
  resist?: number;
  rtl: boolean;
  onOpenChange?: (open: boolean) => void;
  onSlip?: (index: number) => void;
  /** It was let go free: it is gone */
  onPull?: (index: number) => void;
  onTap?: (index: number) => void;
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
}

export interface FanViewProps {
  fan: Fan;
  /** The point every item turns about */
  pivot: { x: number; y: number };
  children: ReactNode;
}

export interface FanItemProps {
  fan: Fan;
  index: number;
  children: ReactNode;
}
