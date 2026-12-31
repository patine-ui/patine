import { Platform, TextInput } from 'react-native';

import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { IS_WEB, PLATFORM, SELECTION_OPACITY } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { useLastLetter } from '@/core/hooks/useLastLetter';
import { useSelectOnFocus } from '@/core/hooks/useSelectOnFocus';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { textStyle } from '@/core/theme/theme.utils';
import { fade, readColor } from '@/core/utils/color.utils';
import { NamedInput } from './NamedInput';
import { styles } from './primitives.styles';
import type { InputFormProps, InputProps } from './primitives.types';

/** React Native Web before 0.22 knows only this name. React Native 0.89 has dropped it from its types. */
const STAYS = { blurOnSubmit: false };

/**
 * A TextInput in the theme's type and colors: secondary placeholder, primary caret and selection, font scaling capped at
 * `MAX_FONT_SCALE`, and no browser outline, since the field around it draws its own focus. `style` goes on top.
 * One line takes no line height: iOS adds the extra space above the letters, so the text would sit low in its field.
 * Right to left, it says it starts at the start: a phone aligns by the app's own language, so an app that switches
 * would start left, and a browser starts an empty field's placeholder left whatever the page's direction.
 * On the web Enter leaves the caret where it is, as in any browser field; React Native Web alone would drop focus on the page.
 * The done key, or leaving the field, never comes before the last letter (`useLastLetter`).
 */
export const Input = ({
  ref,
  theme: themeProp,
  size = 'md',
  style,
  placeholderTextColor,
  selectionColor,
  selectionHandleColor,
  cursorColor,
  maxFontSizeMultiplier = MAX_FONT_SCALE,
  submitBehavior,
  form,
  ...rest
}: InputProps & InputFormProps) => {
  const theme = useTheme(themeProp);
  const rtl = useDirection() === 'rtl';
  const handlers = useLastLetter(rest);
  const selecting = useSelectOnFocus({ ...rest, ...handlers });
  const { primary } = theme.colors;
  // Android fills the selection with the color as it is given, over the letters' ground. iOS thins it by itself, and draws the caret in it.
  const ground = selectionColor ?? primary;
  const solid = typeof ground === 'string' && readColor(ground)?.[3] === 1;
  const selected = Platform.OS === PLATFORM.android && solid ? fade(ground, SELECTION_OPACITY) : ground;
  const stays = IS_WEB && !rest.multiline && submitBehavior !== 'blurAndSubmit';
  // One type for both: `form` comes with the one that needs it.
  const Field = (IS_WEB && form ? NamedInput : TextInput) as typeof TextInput;
  return (
    <Field
      ref={ref}
      {...(IS_WEB && form ? { form } : null)}
      placeholderTextColor={placeholderTextColor ?? theme.colors.textSecondary}
      selectionColor={selected}
      selectionHandleColor={selectionHandleColor ?? selectionColor ?? primary}
      cursorColor={cursorColor ?? primary}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      submitBehavior={submitBehavior ?? (stays ? 'submit' : undefined)}
      {...(stays ? STAYS : null)}
      {...rest}
      {...handlers}
      {...selecting}
      style={[textStyle(theme, size), !rest.multiline && styles.oneLine, rtl && styles.inputRtl, cs.noOutline, style]}
    />
  );
};
