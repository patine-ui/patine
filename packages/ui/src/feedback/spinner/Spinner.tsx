import { SpinRing } from '@/core/components/SpinRing';
import { View } from '@/core/primitives/View';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { SPINNER_SIZE } from './spinner.constants';
import { styles } from './spinner.styles';
import type { SpinnerProps } from './spinner.types';

/** A turning ring in a theme color, the same on every platform, named "Loading" for screen readers. Three still dots when reducing motion. */
export const Spinner = ({
  color = 'primaryText',
  size = 'small',
  animating = true,
  hidesWhenStopped = true,
  'aria-label': accessibilityLabelProp,
  theme: themeProp,
  style,
  ...rest
}: SpinnerProps) => {
  const words = useLabels();
  const theme = useTheme(themeProp);
  return (
    <View
      accessible
      role="progressbar"
      aria-busy={animating}
      aria-label={accessibilityLabelProp ?? words.spinner}
      style={[styles.root, style]}
      {...rest}
    >
      <SpinRing
        size={typeof size === 'number' ? size : SPINNER_SIZE[size]}
        color={theme.colors[color]}
        active={animating}
        shown={animating || !hidesWhenStopped}
      />
    </View>
  );
};
