import { Image } from 'react-native';

import type { PhotoSource } from './photofield.types';
import { hasSize } from './photofield.utils';

/** The source with its size in pixels, read from the picture when the picker didn't say. Rejects when it can't be opened. */
export const withSize = (source: PhotoSource) =>
  hasSize(source)
    ? Promise.resolve(source)
    : new Promise<Required<PhotoSource>>((resolve, reject) => {
        Image.getSize(source.uri, (width, height) => resolve({ uri: source.uri, width, height }), reject);
      });
