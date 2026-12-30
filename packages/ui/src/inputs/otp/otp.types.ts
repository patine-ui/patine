import type React from 'react';
import type { StyleProp, TextInput, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { SlotStyles, ThemableProps, Theme } from '@/core';
import type { FormProps, ValueOf } from '@/core/core.types';
import type { FieldStatusProps } from '@/overlays/sheet/sheet.types';
import type { OTP_INPUT_MODE } from './otp.constants';

/** 'numeric': digits on a number pad. 'text': letters and digits. */
export type OtpInputMode = ValueOf<typeof OTP_INPUT_MODE>;

export type InputOTPSlot = 'container' | 'cell' | 'focusedCell' | 'filledCell' | 'cellText' | 'caret' | 'helperText';

/** `error` and `helperText` work as on the fields; there's no label to mark `required`. */
export interface InputOTPProps extends ThemableProps, Omit<FieldStatusProps, 'required'>, FormProps {
  /** How many characters the code has. Default: 6 */
  length?: number;
  /** The value, when you control it */
  value?: string;
  /** The value at first, when it keeps its own state */
  defaultValue?: string;
  /** As the user types, deletes or pastes, with the code so far */
  onValueChange?: (code: string) => void;
  /** Once the user fills the last cell, with the whole code */
  onComplete?: (code: string) => void;
  /** 'numeric': digits only, on a number pad. 'text': letters and digits. Default: 'numeric' */
  inputMode?: OtpInputMode;
  /** Each character shows as a dot, for a PIN. Default: false */
  secureTextEntry?: boolean;
  /** 'boxes': a box per character. 'bare': a hairline between them and nothing round, for a frame of your own. Default: 'boxes' */
  variant?: 'boxes' | 'bare';
  autoFocus?: boolean;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  /** What screen readers call the field. Default: 'Verification code' */
  'aria-label'?: string;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<InputOTPSlot>;
  /** On the text input; cell `i` gets `${testID}-cell-${i}` */
  testID?: string;
  /** To `focus()`, `blur()` or `clear()` it, such as after a wrong code */
  ref?: React.Ref<InputOTPHandle>;
}

/** What an InputOTP's `ref` holds. `clear()` empties a field that keeps its own state, without `onValueChange`; a controlled one sets `value` to '' */
export interface InputOTPHandle {
  focus: () => void;
  blur: () => void;
  clear: () => void;
}

export interface OtpCellState {
  key: string;
  /** The character, or a dot with `secureTextEntry`; '' while empty */
  char: string;
  /** The field is focused and this cell takes the next character */
  focused: boolean;
  filled: boolean;
  /** The blinking caret: in the focused cell while it's empty */
  caret: boolean;
}

/** What `useInputOTP` hands the field. Named so the build can emit the hook returning it. */
export interface InputOTPState {
  code: string;
  length: number;
  cells: OtpCellState[];
  changeText: (text: string) => void;
  /** With its form: back to `defaultValue` */
  reset: (() => void) | undefined;
  onFocus: () => void;
  onBlur: () => void;
  inputRef: React.RefObject<React.ComponentRef<typeof TextInput> | null>;
}

export interface OtpCellProps {
  cell: OtpCellState;
  /** The mouse over the field, 0 to 1 */
  hover: SharedValue<number>;
  invalid: boolean;
  /** Without a box, and not the first: the hairline at its start */
  bare: boolean;
  divided: boolean;
  theme: Theme;
  slots?: SlotStyles<InputOTPSlot>;
  testID?: string;
}
