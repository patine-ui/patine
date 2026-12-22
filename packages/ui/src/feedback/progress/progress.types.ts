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
}

export interface ProgressProps extends ViewProps, ThemableProps, ProgressValueProps {
  /** What's in progress, above the bar. Text names it for screen readers too */
  label?: React.ReactNode;
  /** The track's height. Default: from the design (4 on iOS and Material, 8 on the web and brand) */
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

export interface ProgressDesign {
  height: number;
  track: keyof Theme['colors'];
}
