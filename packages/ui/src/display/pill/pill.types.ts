import type React from 'react';
import type { GestureResponderEvent, HostInstance, KeyDownEvent, StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { BadgeVariant } from '@/display/badge/badge.types';

export type PillVariant = BadgeVariant;

export interface PillRemoveButtonProps {
  ref?: React.Ref<HostInstance>;
  tabIndex?: 0 | -1;
  onKeyDown?: (event: KeyDownEvent) => void;
}

export interface PillProps extends Omit<ViewProps, 'children' | 'style' | 'role'>, ThemableProps {
  /** The label. A string is drawn in the variant's color; anything else as is */
  children?: React.ReactNode;
  /** 'default', 'secondary', 'outline', 'destructive', 'success' or 'warning', in Badge's colors. Default: 'secondary' */
  variant?: PillVariant;
  /** A small dot before the label, in its color, for a status. Default: false */
  dot?: boolean;
  /** Before the label, such as an icon. An `Icon` without a color takes the label's */
  startIcon?: React.ReactNode;
  /** Makes it a button, for a filter: it answers a mouse and a press */
  onPress?: (event: GestureResponderEvent) => void;
  /** With `onPress`, whether the filter is on: tinted, and announced as pressed or not. Leave it out for a plain button */
  selected?: boolean;
  /** Adds a ✕ after the label, a button of its own */
  onRemove?: () => void;
  /** Names the ✕ for screen readers. Default: 'Remove' and the label */
  removeLabel?: string;
  /** For the ✕'s own button, when a list moves focus between its pills: a `ref`, `tabIndex` and `onKeyDown` */
  removeProps?: PillRemoveButtonProps;
  /** Dims it and blocks both buttons. Default: false */
  disabled?: boolean;
  /** The pill's box */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `label` */
  styles?: SlotStyles<'label'>;
}
