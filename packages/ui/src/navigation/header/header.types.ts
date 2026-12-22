import type React from 'react';
import type { ViewProps } from 'react-native';

import type { SlotStyles, ThemableProps, ValueOf } from '@/core/core.types';
import type { TextSize, TextWeight } from '@/core/theme/theme.types';
import type { HEADER_SIZE } from './header.constants';

export type HeaderSize = ValueOf<typeof HEADER_SIZE>;

export type HeaderSlot = 'bar' | 'title' | 'subtitle' | 'actions';

export interface HeaderProps extends ViewProps, ThemableProps {
  /** The screen's title, read as a heading */
  title?: string;
  /** A line under the title, e.g. "Last seen 5 min ago" */
  subtitle?: string;
  /** Shows a back button that calls this */
  onBack?: () => void;
  /** The back button's name for screen readers. Default: 'Back' */
  backLabel?: string;
  /** Replaces the back button, e.g. a close button or an avatar */
  leading?: React.ReactNode;
  /** Buttons at the end, e.g. `<Button size="icon" variant="ghost">` */
  actions?: React.ReactNode;
  /** 'large' puts a big title under the bar. Default: 'default' */
  size?: HeaderSize;
  /** Per-part style overrides */
  styles?: SlotStyles<HeaderSlot>;
}

export interface HeaderLook {
  height: number;
  titleSize: TextSize;
  titleWeight: TextWeight;
  /** The title's size under the bar when `size="large"` */
  largeSize: TextSize;
}
