import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { OdometerProps } from '@/display/odometer/odometer.types';
import { lineOf, toPlaces } from '@/display/odometer/odometer.utils';

/** The number's text and places, and the line they're drawn on, which grows with the user's font size as the text does. */
export const useOdometer = ({ value, format = String, size = 'md', theme: themeProp }: OdometerProps) => {
  const theme = useTheme(themeProp);
  const { fontScale } = useWindowDimensions();
  const text = format(value);
  const lineHeight = lineOf(theme.typography.sizes[size]);
  return {
    text,
    places: useMemo(() => toPlaces(text), [text]),
    height: lineHeight * Math.min(fontScale, MAX_FONT_SCALE),
    line: useMemo(() => ({ lineHeight }), [lineHeight]),
  };
};
