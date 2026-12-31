import { useState } from 'react';
import type { TextInputProps } from 'react-native';

import { IS_ANDROID, IS_WEB } from '@/core/core.constants';

type Given = Pick<TextInputProps, 'selectTextOnFocus' | 'autoFocus' | 'value' | 'defaultValue' | 'selection' | 'onFocus' | 'onBlur'>;
type Selecting = Pick<TextInputProps, 'selectTextOnFocus' | 'selection' | 'onFocus' | 'onBlur'>;

/**
 * `selectTextOnFocus` that selects once, as the field takes the focus.
 *
 * Android selects the text again at the input's next layout, and that can come with the first letter, as a clear button takes its place: the
 * next letter would replace it. So there the prop is off while the field has the focus.
 *
 * iOS selects only for a press or `focus()`, never for `autoFocus`. So there the field comes with its text selected, and from the moment it
 * has the focus the selection is the user's own.
 */
export const useSelectOnFocus = (given: Given): Selecting | null => {
  const { selectTextOnFocus, autoFocus, value, defaultValue, selection, onFocus, onBlur } = given;
  const [focused, setFocused] = useState(false);
  const text = value ?? defaultValue ?? '';
  const [coming, setComing] = useState(!IS_ANDROID && !IS_WEB && Boolean(autoFocus && selectTextOnFocus && !selection && text));
  if (coming)
    return {
      selection: { start: 0, end: text.length },
      onFocus: (event) => {
        setComing(false);
        onFocus?.(event);
      },
    };
  if (!IS_ANDROID || selectTextOnFocus === undefined) return null;
  return {
    selectTextOnFocus: selectTextOnFocus && !focused,
    onFocus: (event) => {
      setFocused(true);
      onFocus?.(event);
    },
    onBlur: (event) => {
      setFocused(false);
      onBlur?.(event);
    },
  };
};
