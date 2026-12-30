import type React from 'react';
import type { HostInstance, PressableProps, StyleProp, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps, TouchableProps, ValueOf } from '@/core/core.types';
import type { ShadowLevel, TextSize, TextWeight, Theme } from '@/core/theme/theme.types';
import type { BUTTON_SIZE, BUTTON_STATUS, BUTTON_VARIANT, ICON_BUTTON_SIDE } from './button.constants';

export type ButtonVariant = ValueOf<typeof BUTTON_VARIANT>;
export type ButtonSize = ValueOf<typeof BUTTON_SIZE>;
export type ButtonStatus = ValueOf<typeof BUTTON_STATUS>;
type TextButtonSize = Exclude<ButtonSize, keyof typeof ICON_BUTTON_SIDE>;

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'>, ThemableProps, Pick<TouchableProps, 'feedback'> {
  /** The view, to focus or measure it */
  ref?: React.Ref<HostInstance>;
  /** The label. A string is drawn in the variant's text color; anything else is drawn as is */
  children?: React.ReactNode;
  /** Where it goes: a real link (`<a href>`) on the web that crawlers follow, opened with `Linking` on iOS and Android. Call `event.preventDefault()` in `onPress` to keep it from opening */
  href?: string;
  /** With `href`, opens in a new tab on the web. Default: false */
  external?: boolean;
  /**
   * The web: what it does to the form around it, as an HTML button's. 'submit' sends it, by a press or by Enter in one of its text fields;
   * 'reset' puts each field that keeps its own value back to its default, and leaves one you control to the form's `onReset`. On iOS and
   * Android it does nothing. Default: 'button'
   */
  type?: 'button' | 'submit' | 'reset';
  /** 'default' (filled with the primary color), 'secondary', 'outline', 'ghost', 'destructive' or 'link'. Default: 'default' */
  variant?: ButtonVariant;
  /** 'sm', 'default', 'lg', or a square 'icon', 'icon-sm' or 'icon-lg' (give those an `aria-label`). Default: 'default' */
  size?: ButtonSize;
  /** Shows a spinner in place of the start icon, and blocks presses while true. Default: false */
  loading?: boolean;
  /**
   * Shows the work in place, at the same width: a spinner while 'pending', then a check or a cross, then the label again after
   * a moment. Takes a TanStack Query mutation's `status` as is. Presses are ignored while pending and on success; an error can be
   * pressed again. The end is announced
   */
  status?: ButtonStatus;
  /** Words beside the spinner, the check and the cross, which screen readers hear too. The button is as wide as the longest. Default: the marks alone, announced as "Done" and "Failed" */
  statusLabels?: Partial<Record<Exclude<ButtonStatus, 'idle'>, string>>;
  /** Dims the button and blocks presses. Default: false */
  disabled?: boolean;
  /** Before the label, e.g. an icon */
  startIcon?: React.ReactNode;
  /** After the label */
  endIcon?: React.ReactNode;
  /** The button's box */
  style?: StyleProp<ViewStyle>;
  /** Styles for its parts: `label` */
  styles?: SlotStyles<'label'>;
}

export interface ButtonStatusProps {
  status: ButtonStatus;
  /** The last status the button has finished showing */
  seen: ButtonStatus | undefined;
  onSeen: (status: ButtonStatus) => void;
  /** What screen readers hear; `labels` is what's drawn, which icon sizes leave out */
  words?: ButtonProps['statusLabels'];
  shown: ButtonStatus;
  labels?: ButtonProps['statusLabels'];
  color: string;
  /** The check's and the cross's color, by status */
  markColors: Record<'success' | 'error', string>;
  /** Draws a status label as the button draws its own */
  renderLabel: (text: string) => React.ReactNode;
  /** The button's resting content */
  children: React.ReactNode;
}

export interface ButtonColors {
  background: string;
  text: string;
  border: string;
}

export interface ButtonLook {
  heights: Record<TextButtonSize, number>;
  paddingX: Record<TextButtonSize, number>;
  radius: keyof Theme['radius'];
  textSize: Record<TextButtonSize, TextSize>;
  weight: TextWeight;
  /** The lift under a filled or outlined button, as shadcn's `shadow-xs`. Ghost and link buttons stay flat */
  shadow: ShadowLevel;
}
