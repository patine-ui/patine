import type React from 'react';
import type { ViewProps } from 'react-native';

import type { ThemableProps, ValueOf } from '@/core/core.types';
import type { TextSize, TextWeight, Theme } from '@/core/theme/theme.types';
import type { ALERT_VARIANT } from './alert.constants';

export type AlertVariant = ValueOf<typeof ALERT_VARIANT>;

export interface AlertLook {
  radius: keyof Theme['radius'];
  fill: keyof Theme['colors'];
  titleWeight: TextWeight;
  textSize: TextSize;
}

export interface AlertProps extends ViewProps, ThemableProps {
  /** Default: 'default' */
  variant?: AlertVariant;
  /**
   * Turn it to false to dismiss it: it leaves first, what's under it moves up, and then it unmounts. Keep it mounted for that,
   * rather than leaving it out yourself. Default: true
   */
  open?: boolean;
  /** Shown before the title and description */
  icon?: React.ReactNode;
  /** Announce it as soon as it appears, for errors that come after an action. Default: true for 'destructive' */
  live?: boolean;
  /** Shorthand: the AlertTitle, so you don't compose it. `children` follow it */
  title?: React.ReactNode;
  /** Shorthand: the AlertDescription under the title */
  description?: React.ReactNode;
  /** At the alert's end, level with the title: a dismiss ✕ or a small Retry button */
  action?: React.ReactNode;
}
