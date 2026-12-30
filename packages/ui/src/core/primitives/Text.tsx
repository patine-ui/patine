import { createContext, useContext, useMemo } from 'react';
import { Text as RNText, type Role } from 'react-native';

import { MAX_FONT_SCALE } from '@/core/a11y/a11y.constants';
import { pressWithKeys } from '@/core/a11y/press.utils';
import { IS_WEB } from '@/core/core.constants';
import { colorStyles, startAlign } from '@/core/core.styles';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { textStyle } from '@/core/theme/theme.utils';
import type { TextProps } from './primitives.types';
import { NATIVE_WRAP, TEXT_VARIANT, WEB_ROLE } from './text.constants';
import { extrasOf, type TextLook } from './text.utils';

const ROOT_LOOK: TextLook = {
  size: 'md',
  weight: 'regular',
  font: 'body',
  color: 'text',
  leading: undefined,
  tracking: undefined,
  underline: false,
  strikethrough: false,
};

/** The look of the enclosing `Text`, so a nested one inherits what it doesn't set, as in CSS. */
const TextLookContext = createContext<TextLook>(ROOT_LOOK);

/**
 * Text in the theme's type scale and colors. Scales with the user's font size setting, like React Native's Text, up to
 * `MAX_FONT_SCALE` so fixed-height controls don't clip it. On the web it starts at the layout's start edge: the browser would
 * otherwise align each string by its own script, so a Latin name in a right-to-left list would sit on the left. A `Text`
 * inside another takes the outer one's look unless it sets its own. `variant` is a ready set for a purpose, which any prop beats.
 */
export const Text = ({
  variant,
  size,
  weight,
  font,
  color,
  italic,
  underline,
  strikethrough,
  highlight,
  align,
  leading,
  tracking,
  transform,
  wrap,
  role,
  theme: themeProp,
  style,
  maxFontSizeMultiplier = MAX_FONT_SCALE,
  ...rest
}: TextProps) => {
  const theme = useTheme(themeProp);
  const dir = useDirection();
  const parent = useContext(TextLookContext);
  const set: TextProps | undefined = variant && TEXT_VARIANT[variant];
  const s = size ?? set?.size ?? parent.size;
  const w = weight ?? set?.weight ?? parent.weight;
  const f = font ?? set?.font ?? parent.font;
  const c = color ?? set?.color ?? parent.color;
  const l = leading ?? set?.leading ?? parent.leading;
  const t = tracking ?? set?.tracking ?? parent.tracking;
  const under = underline ?? parent.underline;
  const strike = strikethrough ?? parent.strikethrough;
  const look = useMemo(
    () => ({
      size: s,
      weight: w,
      font: f,
      color: c,
      leading: l,
      tracking: t,
      underline: under,
      strikethrough: strike,
    }),
    [s, w, f, c, l, t, under, strike]
  );
  const said = role ?? (IS_WEB && variant ? WEB_ROLE[variant] : undefined);
  const extras = extrasOf(theme, dir, look, {
    variant,
    italic: italic ?? set?.italic,
    underline,
    strikethrough,
    highlight,
    align,
    transform: transform ?? set?.transform,
    wrap,
  });
  return (
    <TextLookContext.Provider value={look}>
      <RNText
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        style={[startAlign[dir], textStyle(theme, s, w, f), colorStyles(theme)[c], extras, style]}
        // iOS and Android log an error for a role they don't know. React Native Web draws a `<p>`.
        {...(said && (IS_WEB || said !== 'paragraph') ? { role: said as Role } : undefined)}
        {...(wrap ? NATIVE_WRAP[wrap] : undefined)}
        {...rest}
        {...(IS_WEB && rest.onPress ? { onKeyDown: pressWithKeys } : undefined)}
      />
    </TextLookContext.Provider>
  );
};
