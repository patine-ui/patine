import { type RefObject, useEffect, useRef } from 'react';
import type { FocusEvent } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { WebElement } from '@/core/core.types';

/**
 * On the web, a toast that closes with focus in it (its action or its close button was pressed) gives focus back to where it
 * came from, so a keyboard keeps its place instead of starting the page over. `before` is the Toaster's: the last thing
 * focused outside its toasts.
 */
export const useToastFocus = (open: boolean, before: RefObject<WebElement | null>) => {
  const root = useRef<WebElement | null>(null);
  useEffect(() => {
    if (!IS_WEB || open || !root.current) return;
    const { activeElement } = root.current.ownerDocument;
    if (activeElement && root.current.contains(activeElement)) before.current?.focus();
  }, [open, before]);
  return root;
};

/** For the Toaster's own view: remembers what had focus before one of its toasts did. */
export const rememberFocus = (before: RefObject<WebElement | null>) => (e: FocusEvent) => {
  const { relatedTarget } = e.nativeEvent as unknown as { relatedTarget: WebElement | null };
  if (relatedTarget && !(e.currentTarget as unknown as WebElement).contains(relatedTarget)) before.current = relatedTarget;
};
