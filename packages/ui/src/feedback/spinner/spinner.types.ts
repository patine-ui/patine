import type { ActivityIndicatorProps } from 'react-native';

import type { ThemableProps } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';

export interface SpinnerProps extends Omit<ActivityIndicatorProps, 'color'>, ThemableProps {
  /** A theme color. Default: 'primaryText' */
  color?: keyof Theme['colors'];
  /** How long it waits before it shows, in ms, so a quick answer never flashes one. A screen reader hears it at once. Default: 0 */
  delay?: number;
  /** Read by screen readers. Default: 'Loading' */
  'aria-label'?: string;
}
