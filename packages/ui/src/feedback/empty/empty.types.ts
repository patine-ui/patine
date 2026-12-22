import type React from 'react';
import type { ViewProps } from 'react-native';

import type { ThemableProps } from '@/core/core.types';
import type { TextSize, Theme } from '@/core/theme/theme.types';

export interface EmptyStateProps extends ViewProps, ThemableProps {
  /** The main line, such as "No messages yet" */
  title: string;
  /** What to do about it, e.g. "Try another search or clear the filters" */
  description?: string;
  /** An illustration, icon or emoji above the title. An `Icon` without a color takes the secondary text's */
  icon?: React.ReactNode;
  /** One or two Buttons under the text */
  action?: React.ReactNode;
}

export interface EmptyLook {
  icon: number;
  iconFill: keyof Theme['colors'];
  titleSize: TextSize;
  maxWidth: number;
}
