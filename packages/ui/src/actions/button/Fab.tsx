import { useReducedMotion } from '@/core/animation/hooks/useReducedMotion';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ContentColor } from '@/core/theme/ContentColor';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { BUTTON_LOOK } from './button.constants';
import { fabStyles, styles } from './button.styles';
import { DEFAULT_FAB_OFFSET } from './link.constants';
import type { FabProps } from './link.types';
import { getFabBox, getFabPlacement } from './link.utils';

/**
 * A floating action button for a screen's main action: compose, add, scan. A raised primary
 * circle; with `label` it extends into a pill. `placement` floats it in a corner.
 */
export const Fab = ({
  icon,
  label,
  size = 'md',
  placement,
  offset = DEFAULT_FAB_OFFSET,
  disabled,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: FabProps) => {
  const theme = useTheme(themeProp);
  const sheet = fabStyles(theme);
  // As Button: over a strong fill the movement answers alone, and with reduce motion the tint is back.
  const tinted = useReducedMotion();
  return (
    <ThemeScope theme={themeProp}>
      <Touchable
        pressFeel
        feedbackColor={theme.colors.onPrimary}
        hover={tinted}
        ripple={tinted}
        role="button"
        disabled={disabled}
        {...rest}
        style={[styles.fab, getFabBox(size), sheet.root, label && sheet.extended, getFabPlacement(placement, offset), style]}
      >
        {icon ? (
          <View style={styles[`fabIcon_${size}`]}>
            <ContentColor color={theme.colors.onPrimary}>
              {typeof icon === 'function' ? icon({ color: theme.colors.onPrimary }) : icon}
            </ContentColor>
          </View>
        ) : null}
        {label ? (
          <Text weight={BUTTON_LOOK.weight} numberOfLines={1} style={[sheet.label, slots?.label]}>
            {label}
          </Text>
        ) : null}
      </Touchable>
    </ThemeScope>
  );
};

// As Button's: a DropdownMenu takes it as a control of its own instead of wrapping it.
Fab.pressable = true;
