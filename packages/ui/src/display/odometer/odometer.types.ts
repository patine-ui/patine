import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native';

import type { ThemableProps } from '@/core/core.types';
import type { TextProps } from '@/core/primitives/primitives.types';
import type { TextSize } from '@/core/theme/theme.types';

export interface OdometerProps extends Omit<ViewProps, 'children' | 'style' | 'role'>, ThemableProps, Pick<TextProps, 'weight' | 'color'> {
  /** A step of the theme's type scale, or a size in points for a hero number. Default: 'md' */
  size?: TextSize | number;
  /** The number. Each digit that changes rolls to its new place */
  value: number;
  /** Turns the value into text, such as an `Intl.NumberFormat`'s `format`. Default: the number as is */
  format?: (value: number) => string;
  /** What a screen reader reads. Default: the text shown */
  'aria-label'?: string;
  /** The row of digits, for layout */
  style?: StyleProp<ViewStyle>;
}

/** One place of the number. Places count from the end, so the ones stay the ones when the number grows. */
export interface OdometerPlace {
  key: string;
  char: string;
  /** Its digit, or null for a comma, a point or a currency sign, which stay still */
  digit: number | null;
}

/** A place as it's drawn now, among the changes of the number. */
export interface OdometerWheel extends OdometerPlace {
  /** It wasn't in the number before */
  fresh: boolean;
  /** It isn't in the number any more, and is on its way out */
  leaving: boolean;
  /** A higher wheel, which turns only as the carry comes */
  carry: boolean;
}

export interface RollingDigitProps extends Omit<OdometerWheel, 'key'> {
  /** Whether the number went up */
  up: boolean;
  /** One line's height as drawn, in points */
  height: number;
  text: Pick<TextProps, 'size' | 'weight' | 'color' | 'allowFontScaling'> & { style: StyleProp<TextStyle> };
  /** The place's key, handed to `onGone` */
  id: string;
  onGone: (key: string) => void;
}
