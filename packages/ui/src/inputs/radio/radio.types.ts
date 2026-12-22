import type React from 'react';
import type { PressableProps, StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { RovingGroup, SlotStyles, ThemableProps, ValueOf } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';
import type { FieldStatusProps } from '@/overlays/sheet/sheet.types';
import type { RADIO_INDICATOR, RADIO_VARIANT } from './radio.constants';

export type RadioVariant = ValueOf<typeof RADIO_VARIANT>;

export interface RadioGroupProps extends ViewProps, ThemableProps, FieldStatusProps {
  /** The question, above the options. Names the group for screen readers too */
  label?: string;
  /** 'card': each option in a bordered box, the chosen one tinted. Default: 'default' */
  variant?: RadioVariant;
  /** The selected item's value, controlled */
  value?: string;
  /** The selected item's value when uncontrolled */
  defaultValue?: string;
  /** Called with the item's value when the user selects one */
  onValueChange?: (value: string) => void;
  /** Disables every item */
  disabled?: boolean;
  /** Lays the items out in a row. Arrow keys move through them either way. Default: 'vertical' */
  orientation?: 'vertical' | 'horizontal';
  /** Shorthand: the choices, so you don't compose RadioGroupItems */
  options?: RadioGroupOption[];
  /** The parts: RadioGroupItems. Leave out when you give `options` */
  children?: React.ReactNode;
}

/** One choice for the shorthand `options`. */
export type RadioGroupOption = Pick<RadioGroupItemProps, 'value' | 'label' | 'description' | 'disabled'>;

export interface RadioGroupItemProps extends Omit<PressableProps, 'children' | 'style' | 'onPress' | 'role'> {
  /** Identifies the choice: the RadioGroup's `value` while it's selected */
  value: string;
  /** Text (or any node) next to the radio. Pressing it selects too */
  label?: React.ReactNode;
  /** A line of secondary text under the label */
  description?: React.ReactNode;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `label` */
  styles?: SlotStyles<'label'>;
}

export type RadioIndicator = ValueOf<typeof RADIO_INDICATOR>;

export interface RadioDesign {
  /** A circle with a dot, or a check mark after the label (iOS lists) */
  indicator: RadioIndicator;
  size: number;
  dot: number;
  ringWidth: number;
  offColor: keyof Theme['colors'];
}

export interface RadioGroupContextValue {
  value: string | undefined;
  select: (value: string) => void;
  theme: Theme;
  disabled: boolean;
  invalid: boolean;
  variant: RadioVariant;
  /** In a row, where cards share the width */
  horizontal: boolean;
  /** Its one Tab stop, and the arrow keys that move and select */
  roving: RovingGroup;
}
