import { useStall } from '@/core/animation/hooks/useStall';
import { SpinRing } from '@/core/components/SpinRing';
import { View } from '@/core/primitives/View';
import { useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { SPINNER_LOOK } from './spinner.constants';
import { styles } from './spinner.styles';
import type { SpinnerProps } from './spinner.types';

/**
 * A dot of ink that swings round with weight, in a theme color, the same on every platform, named "Loading" for screen readers. Every
 * one on the screen is in step. Three still dots when reducing motion.
 */
export const Spinner = ({
  color = 'primaryText',
  size = 'small',
  animating = true,
  hidesWhenStopped = true,
  delay = 0,
  'aria-label': accessibilityLabelProp,
  theme: themeProp,
  style,
  ...rest
}: SpinnerProps) => {
  const words = useLabels();
  const theme = useTheme(themeProp);
  const waited = useStall(animating, animating && delay > 0, delay);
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
        size={typeof size === 'number' ? size : SPINNER_LOOK.sizes[size]}
        color={theme.colors[color]}
        active={animating && (delay <= 0 || waited)}
        shown={!hidesWhenStopped}
      />
    </View>
  );
};
