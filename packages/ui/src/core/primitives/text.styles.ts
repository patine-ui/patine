import { Platform, StyleSheet, type TextStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { endAlign, startAlign } from '@/core/core.styles';
import type { Theme } from '@/core/theme/theme.types';
import { createStyles } from '@/core/theme/theme.utils';
import { contrast, fade, READABLE, readColor } from '@/core/utils/color.utils';
import { TEXT_LOOK } from './text.constants';

export const styles = StyleSheet.create({
  italic: { fontStyle: 'italic' },
  upright: { fontStyle: 'normal' },
  center: { textAlign: 'center' },
  none: { textDecorationLine: 'none' },
  underline: { textDecorationLine: 'underline' },
  strikethrough: { textDecorationLine: 'line-through' },
  both: { textDecorationLine: 'underline line-through' },
  uppercase: { textTransform: 'uppercase' },
  lowercase: { textTransform: 'lowercase' },
  capitalize: { textTransform: 'capitalize' },
  // On the web only: a style for the browser that React Native's types don't have.
  balance: (IS_WEB ? { textWrap: 'balance' } : {}) as TextStyle,
  pretty: (IS_WEB ? { textWrap: 'pretty' } : {}) as TextStyle,
});

export const ALIGN = {
  start: startAlign,
  center: { ltr: styles.center, rtl: styles.center },
  end: endAlign,
} as const;

/** The mark on each line of its own where the words break, on the web. */
const EACH_LINE = Platform.select({ web: { boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' } as object, default: {} });

/** How far the pen must stand off the page to be seen: lime on white is 1.2. */
const PEN_SEEN = 1.1;

/** The ink of the pen: the color on `primary` where it's a pale one the text reads on, as our lime is, else the soft tint of `primary`. */
const penOf = ({ colors }: Theme) => {
  const [pen, text, page] = [colors.onPrimary, colors.text, colors.background].map(readColor);
  const shows = pen && text && page && contrast(pen, text) >= READABLE && contrast(pen, page) > PEN_SEEN;
  return shows ? colors.onPrimary : colors.primaryMuted;
};

export const themed = createStyles((t) => {
  const { quote, code, mark: look } = TEXT_LOOK;
  const mark = { borderRadius: look.radius, paddingHorizontal: look.paddingHorizontal, ...EACH_LINE };
  const bar = { borderColor: t.colors.primary };
  return {
    code: { backgroundColor: t.colors.fill, borderRadius: code.radius, paddingHorizontal: code.paddingHorizontal, ...EACH_LINE },
    // Physical sides on the web: a browser gives a Text the direction of its script, not of the layout.
    quoteltr: {
      ...bar,
      ...(IS_WEB ? { borderLeftWidth: quote.bar, paddingLeft: quote.gap } : { borderStartWidth: quote.bar, paddingStart: quote.gap }),
    },
    quotertl: {
      ...bar,
      ...(IS_WEB ? { borderRightWidth: quote.bar, paddingRight: quote.gap } : { borderStartWidth: quote.bar, paddingStart: quote.gap }),
    },
    pen: { ...mark, backgroundColor: penOf(t) },
    success: { ...mark, backgroundColor: fade(t.colors.success, look.strength) },
    warning: { ...mark, backgroundColor: fade(t.colors.warning, look.strength) },
    danger: { ...mark, backgroundColor: fade(t.colors.danger, look.strength) },
  };
});
