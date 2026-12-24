import { useCallback, useRef } from 'react';
import type { FocusEvent } from 'react-native';

import { FOCUS_TARGETS, FOLLOWING } from '@/core/a11y/a11y.constants';
import { quietShell, type ShellElement } from '@/core/a11y/modalShell.utils';
import type { WebElement } from '@/core/core.types';

const isTabStop = (element: WebElement) => element.getAttribute('tabindex') !== '-1';

/** The empty stops react-native-web puts before and after a modal's content, to catch Tab. */
const isTrapEdge = (element: WebElement) => element.getAttribute('role') === 'presentation' && element.getAttribute('tabindex') === '0';

/**
 * Where focus goes in react-native-web's Modal, on the web. Its trap gives focus to the first element that takes it, even one
 * Tab skips, like a backdrop or a field's frame; and a modal under it takes focus back while this one opens. So focus the trap
 * brings in moves on: when opening, to what asked for it, else to the first control; past either end, to the control there. The
 * box around the content stops being a dialog of its own.
 */
export const useModalFocus = () => {
  const root = useRef<WebElement | null>(null);
  const shown = useRef(false);
  /** True from the first move inside, when opening is over */
  const settled = useRef(false);
  const unquiet = useRef<(() => void) | undefined>(undefined);
  const wanted = useRef<WebElement | null>(null);

  // Stable: a ref callback made on every render would start over each time.
  const setRoot = useCallback((node: unknown) => {
    root.current = node as WebElement | null;
    unquiet.current?.();
    unquiet.current = node ? quietShell(node as ShellElement) : undefined;
    if (node) return;
    shown.current = false;
    settled.current = false;
    wanted.current = null;
  }, []);

  // After the trap is done: it goes on looking for a place until the one it tried has focus.
  const send = (to: WebElement | undefined) => void Promise.resolve().then(() => to?.focus());

  return {
    /** Call after the app's own `onShow`, whose focus counts as asked for */
    onShown: () => {
      shown.current = true;
    },
    contentProps: {
      ref: setRoot,
      onFocus: (e: FocusEvent) => {
        const { target, relatedTarget: from } = e.nativeEvent as unknown as { target: WebElement; relatedTarget: WebElement | null };
        const content = root.current;
        // A modal opened from this one is a portal: React sends its focus here too.
        if (!content?.contains(target)) return;
        if (!shown.current) {
          wanted.current = target;
          return;
        }
        if (from && content.contains(from)) {
          settled.current = true;
          return;
        }
        const controls = Array.from(content.querySelectorAll(FOCUS_TARGETS));
        if (from && isTrapEdge(from)) {
          settled.current = true;
          const pastEnd = content.compareDocumentPosition(from) & FOLLOWING;
          if (!isTabStop(target)) send(controls[pastEnd ? 0 : controls.length - 1]);
        } else if (!settled.current) {
          const asked = wanted.current;
          if (asked && content.contains(asked)) {
            if (asked !== target) send(asked);
          } else if (!isTabStop(target)) send(controls[0]);
          else if (target !== controls[0]) wanted.current = target;
        }
      },
    },
  };
};
