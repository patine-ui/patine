import type { TextStyle } from 'react-native';

import type { TextSize, Theme } from '@/core/theme/theme.types';
import { trackingOf } from '@/core/theme/theme.utils';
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

/**
 * The type step and style to draw `size` with, `scale` times as large for the reader's text size. Worked out here and not by the
 * phone: Android makes large text grow less than small text, and a column has to know how tall its lines are. Past the scale, the
 * largest step's tracking grows with the number.
 */
export const getOdometerText = (
  typography: Theme['typography'],
  size: TextSize | number,
  scale = 1
): { size: TextSize; line: TextStyle & { lineHeight: number } } => {
  const { sizes } = typography;
  const step = typeof size === 'number' ? LARGEST_STEP : size;
  const fontSize = (typeof size === 'number' ? size : sizes[size]) * scale;
  const tracking = trackingOf(typography, step, 'numeric');
  return {
    size: step,
    line: {
      fontSize,
      lineHeight: lineOf(fontSize),
      ...(tracking !== undefined && { letterSpacing: (tracking / sizes[step]) * fontSize }),
    },
  };
};

/** A whole number of points, so every line of a column lands on the same pixels. */
export const lineOf = (fontSize: number) => Math.round(fontSize * LINE_RATIO);
