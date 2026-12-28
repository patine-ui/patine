import { Image } from 'react-native';

import type { PhotoSource, SizedPhoto } from './photocrop.types';
import { hasSize } from './photocrop.utils';

/** The source with its size in pixels, read from the picture when the picker didn't say. Rejects when it can't be opened. */
export const withSize = (source: PhotoSource) =>
  hasSize(source)
    ? Promise.resolve(source)
    : new Promise<SizedPhoto>((resolve, reject) => {
        Image.getSize(source.uri, (width, height) => resolve({ ...source, width, height }), reject);
      });
