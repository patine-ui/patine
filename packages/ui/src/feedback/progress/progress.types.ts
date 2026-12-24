import type React from 'react';
import type { ViewProps } from 'react-native';

import type { SpringShape } from '@/core/animation/animation.types';
import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';
import type { CompletionProps, CompletionStatus } from '@/feedback/completion/completion.types';

/** What a bar and a circle share: the amount and how it reads. */
interface ProgressValueProps {
  /** How far along, from 0 to `max`. Leave it out (or `null`) while the amount is unknown: ink runs along it until one comes */
  value?: number | null;
  /** Default: 100 */
  max?: number;
  /** Draws the amount as text: the percentage, or `formatValue`'s. Default: false */
  showValue?: boolean;
  /** The amount as text, such as "3 of 5 files", drawn with `showValue` and read by screen readers. Default: the percentage */
  formatValue?: (value: number, max: number) => string;
  /** Ends in a check once it's full, and announces "Done", for a task that ends. Leave it off for a gauge, such as storage used. Default: false */
  showCompletion?: boolean;
  /**
   * The work behind it. 'pending' breathes when no new amount has come for a while, 'success' fills it and ends in a check whatever the
   * value, 'error' stops it where it is and ends in a cross. Takes a TanStack Query mutation's `status` as is. Leave it out for a gauge
   */
  status?: CompletionStatus;
  /** Words screen readers hear when it ends. Default: 'Done' and 'Failed' */
  statusLabels?: CompletionProps['statusLabels'];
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
  /** The ring's width, in points. Default: a tenth of `size`, and never under 3 */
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
  danger: keyof Theme['colors'];
  spring: SpringShape;
  /** How long a running task goes without a new amount before it breathes, in ms, and how far it dims */
  stallMs: number;
  stallOpacity: number;
  stallStill: number;
  unknownStill: number;
  thump: number;
}
