import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { OdometerProps } from '@/display/odometer/odometer.types';
import { getOdometerText, toPlaces } from '@/display/odometer/odometer.utils';

/** The number's text and places, and the line they're drawn on, which grows with the user's font size as the text does. */
export const useOdometer = ({ value, format = String, size = 'md', theme: themeProp }: OdometerProps) => {
  const theme = useTheme(themeProp);
  const scale = Math.min(useWindowDimensions().fontScale, MAX_FONT_SCALE);
  const text = format(value);
  const look = useMemo(() => getOdometerText(theme.typography, size, scale), [theme, size, scale]);
  return {
    text,
    places: useMemo(() => toPlaces(text), [text]),
    height: look.line.lineHeight,
    look,
  };
};
