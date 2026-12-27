import type { StyleProp, TextStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { LayoutDirection, Theme } from '@/core/theme/theme.types';
import type { TextProps } from './primitives.types';
import { LEADING, TRACKING_EM } from './text.constants';
import { ALIGN, styles, themed } from './text.styles';

/** What a `Text` hands down to the ones inside it. */
export interface TextLook extends Required<Pick<TextProps, 'size' | 'weight' | 'font' | 'color'>> {
  leading: TextProps['leading'];
  tracking: TextProps['tracking'];
  underline: boolean;
  strikethrough: boolean;
}

type Extras = Pick<TextProps, 'variant' | 'italic' | 'underline' | 'strikethrough' | 'highlight' | 'align' | 'transform' | 'wrap'>;

const linesOf = (underline: boolean, strikethrough: boolean) =>
  underline ? (strikethrough ? styles.both : styles.underline) : strikethrough ? styles.strikethrough : styles.none;

/**
 * The styles of the props a plain Text doesn't use, or nothing for one that uses none. `look` holds what it inherits as well.
 * A browser draws an outer Text's lines through the inner ones by itself; iOS and Android draw the inner one's instead, so
 * there it gets both.
 */
export const extrasOf = (theme: Theme, dir: LayoutDirection, look: TextLook, own: Extras): StyleProp<TextStyle> => {
  const { variant, italic, underline, strikethrough, highlight, align, transform, wrap } = own;
  const { leading, tracking } = look;
  const lined = underline !== undefined || strikethrough !== undefined;
  if (!(variant || leading || tracking || lined || highlight || align || transform || wrap) && italic === undefined) return undefined;
  const size = theme.typography.sizes[look.size];
  const sheet = themed(theme);
  return [
    leading && { lineHeight: Math.round(size * LEADING[leading]) },
    tracking && { letterSpacing: Math.round(size * TRACKING_EM[tracking] * 100) / 100 },
    variant === 'quote' && sheet[`quote${dir}`],
    variant === 'code' && sheet.code,
    italic !== undefined && (italic ? styles.italic : styles.upright),
    lined && (IS_WEB ? linesOf(!!underline, !!strikethrough) : linesOf(look.underline, look.strikethrough)),
    highlight && sheet[highlight === true ? 'pen' : highlight],
    transform && styles[transform],
    align && ALIGN[align][dir],
    wrap && styles[wrap],
  ];
};
