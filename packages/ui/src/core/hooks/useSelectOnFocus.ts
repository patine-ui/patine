import { useState } from 'react';
import type { TextInputProps } from 'react-native';

import { IS_ANDROID } from '@/core/core.constants';

type Selecting = Pick<TextInputProps, 'selectTextOnFocus' | 'onFocus' | 'onBlur'>;

/**
 * `selectTextOnFocus` that selects once, as the field takes the focus. Android selects the text again at the input's next layout, and that
 * can come with the first letter, as a clear button takes its place: the next letter would replace it. So there the prop is off while the
 * field has the focus.
 */
export const useSelectOnFocus = ({ selectTextOnFocus, onFocus, onBlur }: Selecting): Selecting | null => {
  const [focused, setFocused] = useState(false);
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
