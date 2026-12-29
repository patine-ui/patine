import type { TextStyle } from 'react-native';

import type { TextSize, Theme } from '@/core/theme/theme.types';
import { trackingOf } from '@/core/theme/theme.utils';
import { toVisualOrder } from '@/core/utils/bidi.utils';
import { LARGEST_STEP, LINE_RATIO } from './odometer.constants';
import type { OdometerPlace, OdometerWheel } from './odometer.types';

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

/** How far from the end a place is, which is what its key starts with. */
const fromEnd = ({ key }: OdometerPlace) => Number.parseInt(key, 10);

/**
 * The places to draw when what's drawn, `before`, turns into `after`: a digit or a separator further left than any digit there was
 * comes in, one further left than any digit there is goes out, and a sign or a currency in front just moves. One still on its way
 * out stays until it's gone, or comes back in if the number wants it again.
 */
export const toWheels = (before: (OdometerPlace & { leaving?: boolean })[], after: OdometerPlace[]): OdometerWheel[] => {
  const reach = (places: OdometerPlace[]) => Math.max(0, ...places.filter(({ digit }) => digit !== null).map(fromEnd));
  const beyond = (places: OdometerPlace[], limit: number) => {
    const first = places.findIndex(({ digit }) => digit !== null);
    return new Set(first < 0 ? [] : places.slice(first).filter((place) => fromEnd(place) > limit));
  };
  const lowest = [...after].reverse().find(({ digit }) => digit !== null);
  const fresh = beyond(after, reach(before.filter(({ leaving }) => !leaving)));
  const kept = new Set(after.map(({ key }) => key));
  const leaving = [...beyond(before, reach(after))].filter(({ key }) => !kept.has(key));
  const wheels = after.map((place) => ({
    ...place,
    fresh: before.length > 0 && fresh.has(place),
    leaving: false,
    carry: place !== lowest,
  }));
  const start = Math.max(
    0,
    wheels.findIndex(({ digit }) => digit !== null)
  );
  wheels.splice(
    start,
    0,
    ...leaving.map((place) => ({
      ...place,
      fresh: false,
      leaving: true,
      carry: true,
    }))
  );
  return wheels;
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
