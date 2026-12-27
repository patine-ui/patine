import type { ReactNode, RefObject } from 'react';
import type { HostInstance, StyleProp, ViewStyle } from 'react-native';

import type { DerivedValue } from 'react-native-reanimated';

import type { DragGesture, SpringShape } from './animation.types';

/** For `usePeel`. Everything is in points; a width of 0 is a sheet that isn't measured yet, and lies flat. */
export interface PeelOptions {
  width: number;
  height: number;
  corner: 'bottom-end' | 'top-end';
  rtl: boolean;
  open: boolean;
  /** Points of what is under that show when open, at the low end of the fold */
  reveal: number;
  /** Degrees the open fold leans. 0 keeps the fold level all the way, so nothing is ever turned. Default 3 */
  lean?: number;
  /** The corner's hit square. Default 64 */
  grab?: number;
  /** How far the corner is turned up while the sheet is flat. Default 0 */
  rest?: number;
  disabled?: boolean;
  /** A hand opened or closed it. Leave `open` as it was and it goes back */
  onOpenChange?: (open: boolean) => void;
  /** The finger crossed the line where letting go changes the outcome */
  onCross?: (willOpen: boolean) => void;
  /** A finger took the corner */
  onLift?: () => void;
  /** It arrived where it rests, let go by a hand or sent by `open` */
  onLand?: (open: boolean) => void;
}

/** What `usePeel` makes, for a `PeelView`. */
export interface Peel {
  /** Where the corner is now, from the sheet's top left */
  x: DerivedValue<number>;
  y: DerivedValue<number>;
  /** 0 flat, 1 at the open pose */
  progress: DerivedValue<number>;
  /** The fold line, as numbers a canvas can read: turned by `foldAngle` (radians) about this point, what is left of the sheet is above it */
  foldAngle: DerivedValue<number>;
  foldX: DerivedValue<number>;
  foldY: DerivedValue<number>;
  /** For the corner */
  gesture: DragGesture;
  /** The same drag, for the back of the sheet while it is open */
  flapGesture: DragGesture;
  clipStyle: ViewStyle;
  frontStyle: ViewStyle;
  flapStyle: ViewStyle;
  /** What is under: seen through with reduce motion, where it fades in over the sheet */
  underStyle: ViewStyle;
  /** The corner's hit square, which goes with the corner */
  grabStyle: ViewStyle;
  toggle: () => void;
  /**
   * For a mouse over it, or a hint: turns the corner of a flat sheet up this far, or takes an open one this far back toward flat. With
   * nothing, back to where it rests. A sheet that is held or on its way is left alone
   */
  lift: (points?: number, spring?: SpringShape) => void;
  /** For the view around it all: a drag that ends on it is not a click */
  root: RefObject<HostInstance | null>;
  /** What the view needs to lay itself out */
  sheet: Readonly<Required<Pick<PeelOptions, 'width' | 'height' | 'corner' | 'reveal' | 'grab' | 'open' | 'disabled'>>> & {
    /** Reduce motion is on: nothing folds */
    still: boolean;
  };
}

export interface PeelViewProps {
  peel: Peel;
  /** The sheet. It gives the view its height */
  front: ReactNode;
  /** What lies under it, out of reach until it is open */
  behind: ReactNode;
  /** The back of the sheet */
  back: ReactNode;
  /** Fills the corner's hit square: a button, for whoever can't drag */
  handle?: ReactNode;
  /** Light and shadows, drawn over the fold in the sheet's own box */
  shade?: ReactNode;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}
