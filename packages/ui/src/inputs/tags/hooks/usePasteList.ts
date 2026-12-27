import { type RefObject, useEffect, useRef } from 'react';

import { IS_WEB } from '@/core/core.constants';
import type { WebPasteEvent, WebTextInput } from '@/inputs/tags/tags.types';

/** On the web, a one-line input joins pasted lines into one, so a paste with several is taken here, before it does. */
export const usePasteList = (node: RefObject<unknown>, enabled: boolean, onPaste: (text: string) => void) => {
  const latest = useRef(onPaste);
  latest.current = onPaste;

  useEffect(() => {
    const input = node.current as WebTextInput | null;
    if (!IS_WEB || !enabled || !input?.addEventListener) return;
    const listener = (e: WebPasteEvent) => {
      const pasted = e.clipboardData?.getData('text') ?? '';
      if (!/[\n\t]/.test(pasted.trim())) return;
      e.preventDefault();
      const { value, selectionStart, selectionEnd } = input;
      latest.current(value.slice(0, selectionStart ?? value.length) + pasted + value.slice(selectionEnd ?? value.length));
    };
    input.addEventListener('paste', listener);
    return () => input.removeEventListener('paste', listener);
  }, [node, enabled]);
};
