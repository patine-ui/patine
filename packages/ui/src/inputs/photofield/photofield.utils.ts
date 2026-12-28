import { CROP_ZOOM, clampZoom, shownSize } from '@/core/animation/crop.utils';
import type { CroppedPhoto, PhotoCrop, PhotoSource } from './photofield.types';

/** A fraction from an upload as a whole percent, never past the ends. */
export const toPercent = (fraction: number | undefined) =>
  fraction === undefined || Number.isNaN(fraction) ? undefined : Math.round(Math.min(1, Math.max(0, fraction)) * 100);

/** The slider's 0 to 100 and the zoom it stands for. */
export const toZoom = (at: number) => clampZoom(CROP_ZOOM.min + (at / 100) * (CROP_ZOOM.max - CROP_ZOOM.min));
export const fromZoom = (zoom: number) => Math.round(((clampZoom(zoom) - CROP_ZOOM.min) / (CROP_ZOOM.max - CROP_ZOOM.min)) * 100);

/** Where the whole source picture sits so that its `crop` square fills a box `side` wide. */
export const placeCrop = ({ source, crop }: CroppedPhoto, side: number) => {
  const zoom = Math.min(source.width, source.height) / crop.width;
  const { width, height } = shownSize(source, side, zoom);
  const scale = side / crop.width;
  return {
    width,
    height,
    left: -crop.x * scale,
    top: -crop.y * scale,
  };
};

/** The side of the file cut from a crop: its own pixels, held to `max`. */
export const cutSide = (crop: PhotoCrop, max: number) => Math.max(1, Math.min(max, crop.width));

export const hasSize = (source: PhotoSource): source is Required<PhotoSource> => !!source.width && !!source.height;
