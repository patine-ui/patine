import { TextInput } from 'react-native';

import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { textStyle } from '@/core/theme/theme.utils';
import { styles } from './primitives.styles';
import type { InputProps } from './primitives.types';

/** React Native Web before 0.22 knows only this name. React Native 0.89 has dropped it from its types. */
const STAYS = { blurOnSubmit: false };

/**
 * A TextInput in the theme's type and colors: secondary placeholder, primary caret and selection, font scaling capped at
 * `MAX_FONT_SCALE`, and no browser outline, since the field around it draws its own focus. `style` goes on top.
 * One line takes no line height: iOS adds the extra space above the letters, so the text would sit low in its field.
 * Right to left, it says it starts at the start: a phone aligns by the app's own language, so an app that switches
 * would start left, and a browser starts an empty field's placeholder left whatever the page's direction.
 * On the web Enter leaves the caret where it is, as in any browser field; React Native Web alone would drop focus on the page.
 */
export const Input = ({
  ref,
  theme: themeProp,
  size = 'md',
  style,
  placeholderTextColor,
  selectionColor,
  cursorColor,
  maxFontSizeMultiplier = MAX_FONT_SCALE,
  submitBehavior,
  ...rest
}: InputProps) => {
  const theme = useTheme(themeProp);
  const rtl = useDirection() === 'rtl';
  const stays = IS_WEB && !rest.multiline && submitBehavior !== 'blurAndSubmit';
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={placeholderTextColor ?? theme.colors.textSecondary}
      selectionColor={selectionColor ?? theme.colors.primary}
      cursorColor={cursorColor ?? theme.colors.primary}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      submitBehavior={submitBehavior ?? (stays ? 'submit' : undefined)}
      {...(stays ? STAYS : null)}
      {...rest}
      style={[textStyle(theme, size), !rest.multiline && styles.oneLine, rtl && styles.inputRtl, cs.noOutline, style]}
    />
  );
};
