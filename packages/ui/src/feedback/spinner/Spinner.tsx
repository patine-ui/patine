import { ActivityIndicator } from 'react-native';

import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import type { SpinnerProps } from './spinner.types';

/** The platform's own spinning activity indicator in a theme color, named "Loading" for screen readers. */
export const Spinner = ({
  color = 'primary',
  size = 'small',
  'aria-label': accessibilityLabelProp,
  theme: themeProp,
  ...rest
}: SpinnerProps) => {
  const words = useLabels();
  const accessibilityLabel = accessibilityLabelProp ?? words.spinner;
  const theme = useTheme(themeProp);
  return (
    <ActivityIndicator role="progressbar" aria-busy aria-label={accessibilityLabel} size={size} color={theme.colors[color]} {...rest} />
  );
};
