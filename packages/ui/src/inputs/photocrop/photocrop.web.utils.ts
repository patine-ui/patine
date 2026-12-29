import { IS_WEB } from '@/core/core.constants';
import { CROP_LOOK } from './photocrop.constants';
import type { CropRect } from './photocrop.types';
import { fileSizeOf } from './photocrop.utils';
import type { CanvasPage } from './photocrop.web.types';

const page = globalThis as unknown as CanvasPage;

/** The cut as a JPEG of its own, or nothing where it can't be made: off the web, or from a picture the browser may not read. */
export const cutFile = (uri: string, rect: CropRect, turn: number, max: number) =>
  new Promise<Blob | undefined>((resolve) => {
    if (!IS_WEB) return resolve(undefined);
    const picture = new page.Image();
    picture.crossOrigin = 'anonymous';
    picture.onerror = () => resolve(undefined);
    picture.onload = () => {
      const size = fileSizeOf(rect, max);
      const canvas = page.document.createElement('canvas');
      canvas.width = size.width;
      canvas.height = size.height;
      try {
        const draw = canvas.getContext('2d');
        if (!draw) return resolve(undefined);
        // The cut's middle to the file's, turned as it was on screen.
        draw.translate(size.width / 2, size.height / 2);
        draw.scale(size.width / rect.width, size.height / rect.height);
        draw.rotate((turn * Math.PI) / 180);
        draw.drawImage(picture, -(rect.x + rect.width / 2), -(rect.y + rect.height / 2));
        canvas.toBlob((blob) => resolve(blob ?? undefined), 'image/jpeg', CROP_LOOK.quality);
      } catch {
        resolve(undefined);
      }
    };
    picture.src = uri;
  });
