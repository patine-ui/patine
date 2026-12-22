import type { StyleProp, TextStyle, ViewProps, ViewStyle } from 'react-native';

import type { ThemableProps } from '@/core/core.types';
import type { TextProps } from '@/core/primitives/primitives.types';

export interface OdometerProps
  extends Omit<ViewProps, 'children' | 'style' | 'role'>,
    ThemableProps,
    Pick<TextProps, 'size' | 'weight' | 'color'> {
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

export interface RollingDigitProps {
  digit: number;
  /** One line's height as drawn, in points */
  height: number;
  text: Pick<TextProps, 'size' | 'weight' | 'color'> & { style: StyleProp<TextStyle> };
}
