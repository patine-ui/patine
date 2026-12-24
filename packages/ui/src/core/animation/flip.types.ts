import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from './animation.types';

/** For `useFlip`. */
export interface FlipOptions {
  count: number;
  /** Where it should rest by itself: the live face */
  index: number;
  height: number;
  /** Points of finger for one flap. Default 56 */
  travel?: number;
  /** Whether a finger can thumb through. Default true */
  scrub?: boolean;
  /** The most flaps one flick riffles. Default 6 */
  most?: number;
  /** A flap landed: by a hand or by itself */
  onLand?: (index: number, by: 'hand' | 'self') => void;
}

/** What `useFlip` makes, for a `FlipView`. */
export interface Flip {
  /** 2.4 is 40% of the way from face 2 to face 3 */
  at: SharedValue<number>;
  /** Faces `lower` and `lower + 1` are the two mounted. React state, changes only as `at` crosses a whole number */
  lower: number;
  held: SharedValue<boolean>;
  gesture: DragGesture;
  flapStyle: ViewStyle;
  frontStyle: ViewStyle;
  backStyle: ViewStyle;
  shadeFallingStyle: ViewStyle;
  shadeLandingStyle: ViewStyle;
  flipTo: (index: number) => void;
}

export interface FlipViewProps {
  flip: Flip;
  height: number;
  renderFace: (index: number) => ReactNode;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  shadeStyle?: StyleProp<ViewStyle>;
}
