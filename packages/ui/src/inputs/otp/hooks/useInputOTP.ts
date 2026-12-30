import { type ComponentRef, useImperativeHandle, useRef } from 'react';
import type { TextInput } from 'react-native';

import { useFocus } from '@/core/a11y/hooks/useFocus';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { DEFAULT_OTP_LENGTH, OTP_INPUT_MODE, OTP_PITCH } from '@/inputs/otp/otp.constants';
import type { InputOTPProps, InputOTPState } from '@/inputs/otp/otp.types';
import { getCells, readCode, sanitizeCode } from '@/inputs/otp/otp.utils';

/**
 * The code the cells show, and the handler that turns typing and pasting into it. `onComplete` fires when the user fills the
 * last cell. `ref` gets `focus()`, `blur()` and `clear()`.
 */
export const useInputOTP = ({
  length = DEFAULT_OTP_LENGTH,
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  inputMode = OTP_INPUT_MODE.numeric,
  secureTextEntry = false,
  ref,
}: InputOTPProps): InputOTPState => {
  const { giveFeedback } = useFeedback();
  const [raw, setCode, resetCode, reset] = useControllableState(value, defaultValue, onValueChange);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    blur: () => inputRef.current?.blur(),
    clear: () => resetCode(''),
  }));
  const code = sanitizeCode(raw, length, inputMode);
  const focus = useFocus();
  const cells = getCells(code, length, focus.focused, secureTextEntry);

  const changeText = (text: string) => {
    const next = readCode(text, code, length, inputMode);
    if (next === code) return;
    // Each character a little higher than the last, and the last one lands.
    if (next.length < code.length) giveFeedback('delete', { volume: 0.6 });
    else if (next.length === length) giveFeedback('detent');
    else giveFeedback('press', { rate: 1 + OTP_PITCH * next.length });
    setCode(next);
    if (next.length === length) onComplete?.(next);
  };

  return {
    code,
    length,
    cells,
    changeText,
    reset,
    onFocus: focus.onFocus,
    onBlur: focus.onBlur,
    inputRef,
  };
};
