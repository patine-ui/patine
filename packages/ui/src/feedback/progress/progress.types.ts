import type React from 'react';
import type { ViewProps } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';

/** What a bar and a circle share: the amount and how it reads. */
interface ProgressValueProps {
  /** How far along, from 0 to `max`. Leave it out (or `null`) while the amount is unknown: a segment sweeps across */
  value?: number | null;
  /** Default: 100 */
  max?: number;
  /** Draws the amount as text: the percentage, or `formatValue`'s. Default: false */
  showValue?: boolean;
  /** The amount as text, such as "3 of 5 files", drawn with `showValue` and read by screen readers. Default: the percentage */
  formatValue?: (value: number, max: number) => string;
  /** Draws a check once it's full, and announces "Done", for a task that ends. Leave it off for a gauge, such as storage used. Default: false */
  showCompletion?: boolean;
}

export interface ProgressProps extends ViewProps, ThemableProps, ProgressValueProps {
  /** What's in progress, above the bar. Text names it for screen readers too */
  label?: React.ReactNode;
  /** The track's height. Default: 8 */
  height?: number;
  /** Styles for its parts: `indicator`, `label`, `value` */
  styles?: SlotStyles<'indicator' | 'label' | 'value'>;
}

export interface ProgressCircleProps extends ViewProps, ThemableProps, ProgressValueProps {
  /** Across, in points. Default: 48 */
  size?: number;
  /** The ring's width, in points. Default: a tenth of `size` */
  thickness?: number;
  /** In the middle, in place of the `showValue` text: an icon, or a number of your own */
  children?: React.ReactNode;
  /** The ring's color, a theme color. Default: 'primary' */
  color?: keyof Theme['colors'];
}

export interface ProgressLook {
  height: number;
  /** The bar's color */
  fill: keyof Theme['colors'];
  track: keyof Theme['colors'];
}
