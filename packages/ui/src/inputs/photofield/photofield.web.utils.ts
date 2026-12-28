import { IS_WEB } from '@/core/core.constants';
import { PHOTO_LOOK } from './photofield.constants';
import type { CroppedPhoto, PhotoSource } from './photofield.types';
import { cutSide } from './photofield.utils';
import type { WebPage } from './photofield.web.types';

const page = globalThis as unknown as WebPage;

export const releaseUrl = (url: string) => URL.revokeObjectURL(url);

export const toSource = (file: Blob): PhotoSource => ({
  uri: URL.createObjectURL(file),
  fileSize: file.size,
  mimeType: file.type || 'application/octet-stream',
});

/** The browser's own file dialog. `null` when it is closed without a picture. */
export const pickFile = () =>
  new Promise<PhotoSource | null>((resolve) => {
    const input = page.document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      resolve(file ? toSource(file) : null);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });

/** The crop as a JPEG of its own, or nothing where it can't be made: off the web, or from a picture the browser may not read. */
export const cutFile = ({ source, crop }: CroppedPhoto, max: number) =>
  new Promise<Blob | undefined>((resolve) => {
    if (!IS_WEB) return resolve(undefined);
    const picture = new page.Image();
    picture.crossOrigin = 'anonymous';
    picture.onerror = () => resolve(undefined);
    picture.onload = () => {
      const side = cutSide(crop, max);
      const canvas = page.document.createElement('canvas');
      canvas.width = side;
      canvas.height = side;
      try {
        canvas.getContext('2d')?.drawImage(picture, crop.x, crop.y, crop.width, crop.height, 0, 0, side, side);
        canvas.toBlob((blob) => resolve(blob ?? undefined), 'image/jpeg', PHOTO_LOOK.quality);
      } catch {
        resolve(undefined);
      }
    };
    picture.src = source.uri;
  });
