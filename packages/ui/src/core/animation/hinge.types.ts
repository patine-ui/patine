import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from './animation.types';

/** For `useHinge`. */
export interface HingeOptions {
  /** The cover's length from its hinge */
  height: number;
  open: boolean;
  /** Degrees when open. Default 118 */
  angle?: number;
  /** The share of the way at which it catches. Default 0.62 */
  latchAt?: number;
  /** How long it stays open before it falls, in ms. `null` never. Default 2500 */
  holdFor?: number | null;
  /** Stops the clock, such as while what is under has the focus */
  paused?: boolean;
  edge?: 'top' | 'bottom';
  disabled?: boolean;
  onOpenChange?: (open: boolean, by: 'hand' | 'time' | 'code') => void;
  onLatch?: () => void;
  onLand?: () => void;
}

/** What `useHinge` makes, for a `HingeView`. */
export interface Hinge {
  /** 0 shut, 1 open */
  at: SharedValue<number>;
  /** 1 to 0 over `holdFor` */
  left: SharedValue<number>;
  gesture: DragGesture;
  coverStyle: ViewStyle;
  shadeStyle: ViewStyle;
  castStyle: ViewStyle;
  open: () => void;
  close: () => void;
}

export interface HingeViewProps {
  hinge: Hinge;
  cover: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** What is under the cover */
  children: ReactNode;
}
