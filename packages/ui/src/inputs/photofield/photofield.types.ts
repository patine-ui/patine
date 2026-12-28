import type { StyleProp, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { PhotoFieldLabels } from '@/core/theme/labels.types';

export type { PhotoFieldLabels };

/** A picture the app's picker gives. `width` and `height` are read from the picture when left out. */
export interface PhotoSource {
  uri: string;
  width?: number;
  height?: number;
  /** Its weight in bytes and its media type, when the picker says: checked against `maxBytes` and for being a picture */
  fileSize?: number;
  mimeType?: string;
}

/** Why a chosen file was turned away. */
export type PhotoProblem = 'notPicture' | 'tooBig' | 'unreadable';

/** A square of the source picture, in its own pixels. */
export interface PhotoCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A source whose size in pixels is known. */
export type SizedPhoto = PhotoSource & { width: number; height: number };

/** What was chosen: the source picture and the square of it, and on the web the square cut out as a JPEG. */
export interface CroppedPhoto {
  source: SizedPhoto;
  crop: PhotoCrop;
  /**
   * Web only, and only when the browser may read the picture's pixels (one from another origin needs CORS). Elsewhere cut
   * it from `source.uri` by `crop`, on the device or on your server.
   */
  file?: Blob;
}

export interface PhotoUploadControls {
  /** Call with 0 to 1 as bytes go up. Until the first call no percent is shown */
  onProgress: (fraction: number) => void;
  /** Aborted when the user cancels or the field goes away */
  signal: AbortSignal;
}

export type PhotoShape = 'circle' | 'square';

export type PhotoFieldSlot = 'card' | 'photo' | 'action' | 'status' | 'actions' | 'stage' | 'hint';

export interface PhotoFieldProps extends ThemableProps {
  /** The finished photo's address, when you control it; `null` for none */
  value?: string | null;
  defaultValue?: string | null;
  /** After the user finishes a new photo (with what they chose) or removes it (`null`) */
  onValueChange?: (value: string | null, photo?: CroppedPhoto) => void;
  /**
   * Your picker: an image library or the camera. Resolve `null` when the user backs out. On the web the field picks and takes
   * dropped files by itself; on a phone there is no Add button without this.
   */
  onPick?: () => Promise<PhotoSource | null | undefined>;
  /**
   * Your upload. Resolve with the stored photo's address, or nothing to keep the local one; reject to offer Try again.
   * Without it the photo is done as soon as it is cropped.
   */
  onUpload?: (photo: CroppedPhoto, controls: PhotoUploadControls) => Promise<string | undefined> | Promise<void>;
  /** The person, for screen readers and the initials when a picture fails to load */
  name?: string;
  /** The picture's side, in points. Default: 208 */
  size?: number;
  /** Default: 'circle' */
  shape?: PhotoShape;
  /** The web's cut file is at most this many pixels a side. Default: 512 */
  maxSize?: number;
  /** A file heavier than this is turned away, where its weight is known. Default: 10 MB */
  maxBytes?: number;
  disabled?: boolean;
  labels?: Partial<PhotoFieldLabels>;
  style?: StyleProp<ViewStyle>;
  styles?: SlotStyles<PhotoFieldSlot>;
  testID?: string;
}

/** Where the field is between no photo and a finished one. */
export type PhotoStep =
  | { at: 'rest' }
  | { at: 'crop'; source: SizedPhoto }
  | { at: 'uploading'; photo: CroppedPhoto; progress?: number }
  | { at: 'stopped'; photo: CroppedPhoto };
