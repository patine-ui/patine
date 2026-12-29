import { type RefObject, useEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

import { focusedElement } from '@/core/a11y/keyboard.utils';
import { focusReader, justPressed } from '@/core/a11y/readerFocus';
import { IS_ANDROID, IS_WEB } from '@/core/core.constants';

/**
 * While `open`, remembers what had focus (on the web, the field that opened a sheet) and gives focus back when it closes.
 * It looks while rendering, since by the time effects run an autofocused search field inside has already taken focus.
 * On Android the screen reader goes back to what was pressed to open it. `returnTo` takes the place of both, and on iOS too, where
 * the system does it otherwise.
 */
export const useReturnFocus = (open: boolean, returnTo?: RefObject<HostInstance | null>) => {
  const [wasOpen, setWasOpen] = useState(false);
  const [opener, setOpener] = useState<ReturnType<typeof focusedElement>>(null);
  if (open !== wasOpen) {
    setWasOpen(open);
    setOpener(open ? focusedElement() : null);
  }
  useEffect(() => {
    if (!open) return;
    // Without scrolling: a bar that slid away while this was open is still outside, and the browser would move the page to it.
    return () => {
      const asked = IS_WEB ? (returnTo?.current as typeof opener | undefined) : null;
      (asked ?? opener)?.focus({ preventScroll: true });
    };
  }, [open, opener, returnTo]);
  const pressed = useRef<object>(null);
  const was = useRef(false);
  useEffect(() => {
    if (IS_WEB) return;
    const closed = was.current && !open;
    was.current = open;
    if (open) {
      pressed.current = IS_ANDROID ? justPressed() : null;
      return;
    }
    const back = closed ? (returnTo?.current ?? pressed.current) : null;
    pressed.current = null;
    if (back) return focusReader(back);
  }, [open, returnTo]);
};
