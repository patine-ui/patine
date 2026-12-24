import type { ReactNode, RefObject } from 'react';
import type { HostInstance, StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from './animation.types';

/** For `useHinge`. */
export interface HingeOptions {
  /** The cover's length from its hinge */
  height: number;
  /** Whether it is up. Yours to keep: every change is asked for through `onOpenChange` */
  open: boolean;
  /** Degrees when open. Default 118 */
  angle?: number;
  /** The share of the way at which it catches. Default 0.62 */
  latchAt?: number;
  /** How long it stays open before it falls, in ms. `null` never. Default 2500 */
  holdFor?: number | null;
  /** Stops the clock, such as while what is under has the focus */
  paused?: boolean;
  /** Where the hinge is. Default 'top' */
  edge?: 'top' | 'bottom';
  /** It can't be lifted, and what is under it can't be reached even if it is up */
  disabled?: boolean;
  /** From `useHover`: a shut cover rises a little under a mouse */
  hover?: SharedValue<number>;
  /** A finger let go of it, its time ran out, or `open()` or `close()` was called */
  onOpenChange?: (open: boolean, by: 'hand' | 'time' | 'code') => void;
  /** It went up past `latchAt`, under a finger or by itself */
  onLatch?: () => void;
  /** It came down and is shut */
  onLand?: () => void;
}

/** What `useHinge` makes, for a `HingeView`. */
export interface Hinge {
  /** 0 shut, 1 open */
  at: SharedValue<number>;
  /** 1 to 0 over `holdFor` */
  left: SharedValue<number>;
  /** Open and past `latchAt`: only then can what is under it be touched, focused or read. React state */
  reachable: boolean;
  gesture: DragGesture;
  edge: 'top' | 'bottom';
  /** The cover's view. On the web it keeps the click that ends a drag from pressing the cover */
  coverRef: RefObject<HostInstance | null>;
  coverStyle: ViewStyle;
  shadeStyle: ViewStyle;
  castStyle: ViewStyle;
  open: () => void;
  close: () => void;
}

export interface HingeViewProps {
  hinge: Hinge;
  /** Fills the box it covers, so give `style` the size */
  cover: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** The cover's shade as it leans: its colour and corners */
  shadeStyle?: StyleProp<ViewStyle>;
  /** The shadow the cover throws on what is under: its colour and corners */
  castStyle?: StyleProp<ViewStyle>;
  /** What is under the cover */
  children: ReactNode;
}
