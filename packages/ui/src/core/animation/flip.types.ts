import type { ReactNode, RefObject } from 'react';
import type { HostInstance, StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from './animation.types';

/** For `useFlip`. */
export interface FlipOptions {
  count: number;
  /** Where it should rest by itself: the live face. -1 is the blank before the first */
  index: number;
  /** Points of finger for one flap. Default 56 */
  travel?: number;
  /** Whether a finger can thumb through. Default true */
  scrub?: boolean;
  /** The most flaps one flick riffles. Default 6 */
  most?: number;
  /** A flap landed: by a hand or by itself */
  onLand?: (index: number, by: 'hand' | 'self') => void;
  /** A hand let go, and this is the face it comes to rest on. It stays there until `index` changes */
  onLetGo?: (index: number) => void;
  /** Pressed, and not dragged */
  onTap?: () => void;
}

/** What `useFlip` makes, for a `FlipView`. */
export interface Flip {
  /** 2.4 is 40% of the way from face 2 to face 3 */
  at: SharedValue<number>;
  /** Faces `lower` and `lower + 1` are the two mounted. React state, changes only as `at` crosses a whole number */
  lower: number;
  count: number;
  held: SharedValue<boolean>;
  gesture: DragGesture;
  /** `FlipView`'s own box, which a drag inside a zoomed page is measured by */
  node: RefObject<HostInstance | null>;
  flipTo: (index: number) => void;
}

export interface FlipViewProps {
  flip: Flip;
  height: number;
  /** Keep it stable (`useCallback`), or both faces are drawn again with every render */
  renderFace: (index: number) => ReactNode;
  /** Lifts the top flap by this share of a whole turn, whatever the gesture does: how it answers a mouse */
  lean?: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
  /** The board: its ground, its corners, its edge. Also what is seen past the first and the last face, so it needs a ground */
  faceStyle?: StyleProp<ViewStyle>;
  /** The colour a turning flap darkens to, and the one it lands on, at their darkest */
  shadeStyle?: StyleProp<ViewStyle>;
}

export type FlipPart = 'top' | 'bottom';
