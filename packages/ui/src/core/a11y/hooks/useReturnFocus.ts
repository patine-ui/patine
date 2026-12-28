import { useEffect, useRef, useState } from 'react';

import { focusedElement } from '@/core/a11y/keyboard.utils';
import { focusReader, justPressed } from '@/core/a11y/readerFocus';
import { IS_ANDROID } from '@/core/core.constants';

/**
 * While `open`, remembers what had focus (on the web, the field that opened a sheet) and gives focus back when it closes.
 * It looks while rendering, since by the time effects run an autofocused search field inside has already taken focus.
 * On Android the screen reader goes back to what was pressed to open it.
 */
export const useReturnFocus = (open: boolean) => {
  const [wasOpen, setWasOpen] = useState(false);
  const [opener, setOpener] = useState<ReturnType<typeof focusedElement>>(null);
  if (open !== wasOpen) {
    setWasOpen(open);
    setOpener(open ? focusedElement() : null);
  }
  useEffect(() => {
    if (!open || !opener) return;
    // Without scrolling: a bar that slid away while this was open is still outside, and the browser would move the page to it.
    return () => opener.focus({ preventScroll: true });
  }, [open, opener]);
  const pressed = useRef<object>(null);
  useEffect(() => {
    if (!IS_ANDROID) return;
    if (open) {
      pressed.current = justPressed();
      return;
    }
    const back = pressed.current;
    pressed.current = null;
    if (back) return focusReader(back);
  }, [open]);
};
