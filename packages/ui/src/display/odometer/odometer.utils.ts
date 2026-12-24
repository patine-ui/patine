import type { TextStyle } from 'react-native';

import type { TextSize, Theme } from '@/core/theme/theme.types';
import { toVisualOrder } from '@/core/utils/bidi.utils';
import { LARGEST_STEP, LINE_RATIO } from './odometer.constants';
import type { OdometerPlace } from './odometer.types';

/** The text cut into places, in the order it's seen. */
export const toPlaces = (text: string): OdometerPlace[] => {
  const chars = Array.from(toVisualOrder(text));
  return chars.map((char, i) => {
    const digit = char >= '0' && char <= '9' ? Number(char) : null;
    return {
      key: `${chars.length - i}${digit === null ? char : ''}`,
      // A space on its own has no width in a browser; one that doesn't break does.
      char: char === ' ' ? '\u00A0' : char,
      digit,
    };
  });
};

/** The type step and style to draw `size` with. Past the scale, the largest step's tracking grows with the number. */
export const getOdometerText = (
  { sizes, tracking }: Theme['typography'],
  size: TextSize | number
): { size: TextSize; line: TextStyle & { lineHeight: number } } => {
  if (typeof size !== 'number') {
    return {
      size,
      line: { lineHeight: lineOf(sizes[size]) },
    };
  }
  return {
    size: LARGEST_STEP,
    line: {
      fontSize: size,
      lineHeight: lineOf(size),
      letterSpacing: ((tracking?.[LARGEST_STEP] ?? 0) / sizes[LARGEST_STEP]) * size,
    },
  };
};

/** A whole number of points, so every line of a column lands on the same pixels. */
export const lineOf = (fontSize: number) => Math.round(fontSize * LINE_RATIO);
