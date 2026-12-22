import { type RefObject, useCallback, useEffect, useRef } from 'react';

import { dropCaret } from '@/core/a11y/keyboard.utils';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';

/**
 * For the wheel's typing field: once it goes away, gives focus to the wheel, so its keys go on working. Not to the row that
 * was pressed, since focusing it scrolls it back into view, away from the typed value. Focus that left by itself stays.
 */
export const useTypingFocus = (wheelRef: RefObject<HostRef | null>) => {
  const left = useRef(false);
  useEffect(
    () => () => {
      if (!IS_WEB || left.current) return;
      dropCaret();
      wheelRef.current?.focus();
    },
    [wheelRef]
  );
  return useCallback(() => {
    left.current = true;
  }, []);
};
