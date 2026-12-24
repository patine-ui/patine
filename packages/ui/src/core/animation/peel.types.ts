import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from './animation.types';

/** For `usePeel`. */
export interface PeelOptions {
  width: number;
  height: number;
  corner: 'bottom-end' | 'top-end';
  rtl: boolean;
  open: boolean;
  /** Points of what is under that show when open */
  reveal: number;
  /** Degrees the open fold leans. Default 5 */
  lean?: number;
  /** The corner's hit square. Default 64 */
  grab?: number;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The finger crossed the line where letting go changes the outcome */
  onCross?: (willOpen: boolean) => void;
}

/** What `usePeel` makes, for a `PeelView`. */
export interface Peel {
  /** Where the corner is now */
  x: SharedValue<number>;
  y: SharedValue<number>;
  /** 0 flat, 1 at the open pose */
  progress: SharedValue<number>;
  /** The fold line, as numbers a canvas can read */
  foldAngle: SharedValue<number>;
  foldX: SharedValue<number>;
  foldY: SharedValue<number>;
  gesture: DragGesture;
  clipStyle: ViewStyle;
  frontStyle: ViewStyle;
  flapStyle: ViewStyle;
  toggle: () => void;
}

export interface PeelViewProps {
  peel: Peel;
  front: ReactNode;
  /** What lies under it */
  behind: ReactNode;
  /** The back of the sheet */
  back: ReactNode;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}
