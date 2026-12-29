import type { CroppedPhoto, PhotoProblem, PhotoSource } from './photofield.types';

/** A fraction from an upload as a whole percent, never past the ends. */
export const toPercent = (fraction: number | undefined) =>
  fraction === undefined || Number.isNaN(fraction) ? undefined : Math.round(Math.min(1, Math.max(0, fraction)) * 100);

/** Where the whole source picture sits so that its `crop` square fills a box `side` wide. */
export const placeCrop = ({ source, crop }: CroppedPhoto, side: number) => {
  const scale = side / crop.width;
  return {
    width: source.width * scale,
    height: source.height * scale,
    left: -crop.x * scale,
    top: -crop.y * scale,
  };
};

/** Why a chosen file can't be used, from what its picker said of it. */
export const turnedAway = ({ mimeType, fileSize }: PhotoSource, maxBytes: number): PhotoProblem | undefined => {
  if (mimeType && !mimeType.startsWith('image/')) return 'notPicture';
  if (fileSize && fileSize > maxBytes) return 'tooBig';
};
