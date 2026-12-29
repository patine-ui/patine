import { useCallback, useMemo, useState } from 'react';
import { useWindowDimensions } from 'react-native';

import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { useTheme } from '@/core/theme/ThemeProvider';
import type { OdometerProps } from '@/display/odometer/odometer.types';
import { getOdometerText, toPlaces, toWheels } from '@/display/odometer/odometer.utils';

/** The number's text and places, and the line they're drawn on, which grows with the user's font size as the text does. */
export const useOdometer = ({ value, format = String, size = 'md', theme: themeProp }: OdometerProps) => {
  const theme = useTheme(themeProp);
  const scale = Math.min(useWindowDimensions().fontScale, MAX_FONT_SCALE);
  const text = format(value);
  const look = useMemo(() => getOdometerText(theme.typography, size, scale), [theme, size, scale]);
  const [shown, setShown] = useState(() => {
    const places = toPlaces(text);
    return {
      text,
      value,
      up: true,
      places,
      wheels: toWheels([], places),
    };
  });
  // Worked out as the number changes, during render, so a place that comes or goes is never drawn without knowing it.
  if (shown.text !== text) {
    const places = toPlaces(text);
    setShown({
      text,
      value,
      up: Math.abs(value) === Math.abs(shown.value) ? shown.up : Math.abs(value) > Math.abs(shown.value),
      places,
      wheels: toWheels(shown.places, places),
    });
  }
  const remove = useCallback((key: string) => {
    setShown((now) => ({
      ...now,
      wheels: now.wheels.filter((wheel) => !(wheel.leaving && wheel.key === key)),
    }));
  }, []);
  return {
    text,
    up: shown.up,
    wheels: shown.wheels,
    remove,
    height: look.line.lineHeight,
    look,
  };
};
