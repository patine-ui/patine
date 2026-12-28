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
  /** The side of the crop window, in points */
  side: number;
  /** The window's middle, from the corner of the view that takes the gesture */
  middle: number;
  spring: SpringShape;
  /** Where it comes to rest, after a finger lets go or a key moves it */
  onRest: (view: CropView) => void;
}

export interface Crop {
  gesture: ReturnType<typeof Gesture.Simultaneous>;
  style: ViewStyle & ImageStyle;
  zoomTo: (zoom: number) => void;
  nudge: (dx: number, dy: number) => void;
}
