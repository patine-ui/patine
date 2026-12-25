import type { ImageSourcePropType } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { LightboxLabels } from '@/core/theme/labels.types';

export interface LightboxImage {
  /** A URL, or a `require`d image, as on Image and Avatar */
  src: string | ImageSourcePropType;
  /** Read by screen readers */
  alt?: string;
}

export type LightboxSlot = 'backdrop' | 'bar' | 'close' | 'counter';

export interface ImageViewerProps extends ThemableProps {
  images: readonly LightboxImage[];
  open: boolean;
  /** Closed by the close button, a swipe down, Escape or Android back */
  onOpenChange: (open: boolean) => void;
  /** The image shown, from 0. Pair with `onValueChange` to control it */
  value?: number;
  /** The first image when uncontrolled. Default: 0 */
  defaultValue?: number;
  /** The user went to another image. Not called when you change `value` */
  onValueChange?: (index: number) => void;
  /** Close by dragging an image down. Default: true */
  swipeToClose?: boolean;
  /** Its built-in text, for translation */
  labels?: Partial<LightboxLabels>;
  /** Per-part style overrides */
  styles?: SlotStyles<LightboxSlot>;
  testID?: string;
}

/** An image's zoom and pan, in points from its center. */
export interface ZoomState {
  scale: number;
  x: number;
  y: number;
}

export interface ZoomableImageProps {
  image: LightboxImage;
  active: boolean;
  /** A zoom asked for by a key: the scale, and a counter so the same scale can be asked again */
  command: { scale: number; id: number } | null;
  swipeToClose: boolean;
  /** How far down a finger has pulled the image, shared with the backdrop behind it */
  pulled: SharedValue<number>;
  spring: SpringShape;
  onZoomChange: (zoomed: boolean) => void;
  onDismiss: () => void;
}

export type { LightboxLabels } from '@/core/theme/labels.types';
