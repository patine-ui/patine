import { useCallback, useState } from 'react';

import { formText } from '@/core/utils/form.utils';

/**
 * Controlled when `value` is defined; otherwise keeps its own state seeded from `defaultValue`. The third item sets its own
 * state without calling `onValueChange`, for a change from code (a ref's `clear()`). The fourth is what a reset of the form around it
 * does, as React does it: back to `defaultValue` as it is now, and `undefined` when controlled, where the state is the app's to reset.
 */
export const useControllableState = <T>(
  value: T | undefined,
  defaultValue: T | (() => T),
  onValueChange?: (next: T) => void
): [T, (next: T) => void, (next: T) => void, (() => void) | undefined] => {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;

  const setValue = useCallback(
    (next: T) => {
      if (!controlled) setInner(() => next);
      onValueChange?.(next);
    },
    [controlled, onValueChange]
  );

  const reset = () => {
    const first = typeof defaultValue === 'function' ? (defaultValue as () => T)() : defaultValue;
    if (formText(first) !== formText(inner)) setValue(first);
  };

  return [controlled ? value : inner, setValue, setInner, controlled ? undefined : reset];
};
