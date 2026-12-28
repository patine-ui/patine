import type React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { PhotoCropLabels } from '@/core/theme/labels.types';

export type { PhotoCropLabels };

/** A picture the app's picker gives. `width` and `height` are read from the picture when left out. */
export interface PhotoSource {
  uri: string;
  width?: number;
  height?: number;
  /** Its weight in bytes and its media type, when the picker says: checked against `maxBytes` and for being a picture */
  fileSize?: number;
  mimeType?: string;
}

/** A source whose size in pixels is known. */
export type SizedPhoto = PhotoSource & { width: number; height: number };

/** A box of the source picture, in its own pixels. */
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CropShape = 'circle' | 'square' | 'wide';

export interface CropSizePixels {
  width: number;
  height: number;
}

/** What was cut. */
export interface PhotoCut {
  source: SizedPhoto;
  shape: CropShape;
  /** The cut in the picture's own pixels. With a `turn`, turn the picture about the box's middle first */
  crop: CropRect;
  /** How far the picture was straightened, in degrees, clockwise */
  turn: number;
  /**
   * Web only, and only when the browser may read the picture's pixels (one from another origin needs CORS): the cut as a JPEG.
   * Elsewhere cut it from `source.uri` by `crop` and `turn`, on the device or on your server.
   */
  file?: Blob;
}

/** What an app's own preview gets: the shape being cut, and `cut`, the live cut drawn `width` wide. */
export interface CropPreviewInfo {
  shape: CropShape;
  /** The controls stand beside the picture: there is room */
  wide: boolean;
  cut: (width: number, radius?: number) => React.ReactNode;
}

export type PhotoCropSlot = 'card' | 'stage' | 'hint';

export interface PhotoCropProps extends ThemableProps {
  /** The picture to cut */
  source: PhotoSource;
  /** The shapes on offer, the first one chosen. With one there is no switch. Default: all three */
  shapes?: CropShape[];
  /** The wide cut's width over its height. Default: 3 */
  wideRatio?: number;
  /** Where to start: a point of the picture, as a fraction of its width and height. Another shape opens on what was framed. Default: its middle */
  focus?: { x: number; y: number };
  /** A ruler that turns the picture up to 15° either way. Default: true */
  straighten?: boolean;
  /** The smallest cut, in the picture's pixels, that still looks sharp where it goes. Smaller ones are warned about */
  minSize?: Partial<Record<CropShape, CropSizePixels>>;
  /** The cut in the place it goes to, drawn by you with `cut`, in place of the plain previews. Called on phones too: return null for none */
  renderPreview?: (info: CropPreviewInfo) => React.ReactNode;
  onUse: (cut: PhotoCut) => void;
  /** Without it there is no Cancel button */
  onCancel?: () => void;
  /** Offers another picture in place of Cancel while the cut is too small */
  onAnother?: () => void;
  /** The web's cut file is at most this many pixels a side. Default: 1600 */
  maxSize?: number;
  labels?: Partial<PhotoCropLabels>;
  style?: StyleProp<ViewStyle>;
  styles?: SlotStyles<PhotoCropSlot>;
  testID?: string;
}
