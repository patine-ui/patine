import type { ImageStyle, ViewStyle } from 'react-native';

import type { Gesture } from 'react-native-gesture-handler';

import type { SpringShape } from '@/core/animation/animation.types';

/** How a picture sits under a crop window: `zoom` over just covering it, and how far its middle is from the window's. */
export interface CropView {
  zoom: number;
  x: number;
  y: number;
}

export interface CropSize {
  width: number;
  height: number;
}

export interface CropOptions {
  /** The picture's own size, in its pixels */
  image: CropSize;
  /** The crop window, in points */
  window: CropSize;
  /** The window's middle, from the corner of the view that takes the gesture */
  middle: { x: number; y: number };
  spring: SpringShape;
  /** Where it comes to rest, after a finger lets go or a key moves it */
  onRest: (view: CropView) => void;
}

export interface Crop {
  gesture: ReturnType<typeof Gesture.Simultaneous>;
  /** For the picture, or each copy of it, inside a box the size of the window */
  style: ViewStyle & ImageStyle;
  zoomTo: (zoom: number) => void;
  /** Turns the picture, in degrees, keeping the window full. Returns where that leaves it */
  turnTo: (degrees: number) => CropView;
  /** Puts a point of the picture in the window's middle, at the zoom it is at. Returns where that leaves it */
  lookAt: (focus: { x: number; y: number }) => CropView;
  nudge: (dx: number, dy: number) => void;
}
