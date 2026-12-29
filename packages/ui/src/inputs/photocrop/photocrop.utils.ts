import { CROP_ZOOM, clampZoom } from '@/core/animation/crop.utils';
import { CROP_LOOK } from './photocrop.constants';
import type { CropRect, CropShape, CropSizePixels, PhotoSource, SizedPhoto } from './photocrop.types';

/** The slider's 0 to 100 and the zoom it stands for. */
export const toZoom = (at: number) => clampZoom(CROP_ZOOM.min + (at / 100) * (CROP_ZOOM.max - CROP_ZOOM.min));
export const fromZoom = (zoom: number) => Math.round(((clampZoom(zoom) - CROP_ZOOM.min) / (CROP_ZOOM.max - CROP_ZOOM.min)) * 100);

export const hasSize = (source: PhotoSource): source is SizedPhoto => !!source.width && !!source.height;

/** The crop window for a shape: the biggest of its ratio that leaves `margin` round it in the stage. */
export const windowFor = (stage: CropSizePixels, ratio: number, margin: { x: number; y: number }): CropSizePixels => {
  const across = stage.width - margin.x * 2;
  const down = stage.height - margin.y * 2;
  return {
    width: Math.min(across, down * ratio),
    height: Math.min(down, across / ratio),
  };
};

export const ratioOf = (shape: CropShape, wideRatio: number) => (shape === 'wide' ? wideRatio : 1);

/**
 * The degrees the ruler stands at after being pulled `distance` points from `from`: pulled left, the picture turns clockwise.
 * Zero holds on: it takes `detent` points more to leave it, from either side.
 */
export const turnAfter = (from: number, distance: number) => {
  const { degree, detent, turn } = CROP_LOOK;
  const at = from * degree + Math.sign(from) * detent - distance;
  const past = Math.max(0, Math.abs(at) - detent);
  return Math.max(-turn, Math.min(turn, Math.round((Math.sign(at) * past) / degree) || 0));
};

/** Whether a cut has fewer pixels than the place it goes to needs. */
export const isSmall = (rect: CropRect, need: CropSizePixels | undefined) =>
  !!need && (rect.width < need.width || rect.height < need.height);

/** The pixels of the file made from a cut: its own, held to `max` on the longer side. */
export const fileSizeOf = (rect: CropRect, max: number): CropSizePixels => {
  const scale = Math.min(1, max / Math.max(rect.width, rect.height));
  return {
    width: Math.max(1, Math.round(rect.width * scale)),
    height: Math.max(1, Math.round(rect.height * scale)),
  };
};
