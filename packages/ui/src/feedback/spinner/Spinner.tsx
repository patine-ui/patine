import { ActivityIndicator } from 'react-native';

import { useComponentTheme, useLabels } from '@/core/theme/ThemeProvider';
import type { SpinnerProps } from './spinner.types';

/** The platform's own spinning activity indicator in a theme color, named "Loading" for screen readers. */
export const Spinner = ({
  color = 'primary',
  size = 'small',
  'aria-label': accessibilityLabelProp,
  theme: themeProp,
  design,
  ...rest
}: SpinnerProps) => {
  const words = useLabels();
  const accessibilityLabel = accessibilityLabelProp ?? words.spinner;
  const { theme } = useComponentTheme(themeProp, design);
  return (
    <ActivityIndicator role="progressbar" aria-busy aria-label={accessibilityLabel} size={size} color={theme.colors[color]} {...rest} />
  );
};
