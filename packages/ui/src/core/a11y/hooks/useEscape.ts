import { useEffect, useRef } from 'react';

import { KEY } from '@/core/a11y/a11y.constants';
import { swallowKeyUp } from '@/core/a11y/keyboard.utils';
import { IS_WEB } from '@/core/core.constants';

interface EscapeEvent {
  key: string;
  preventDefault: () => void;
  stopPropagation: () => void;
}
// Method syntax on purpose: TypeScript checks it bivariantly, so the DOM's Document (where present) fits this shape.
interface DocumentLike {
  addEventListener(type: 'keydown', listener: (event: EscapeEvent) => void, capture: boolean): void;
  removeEventListener(type: 'keydown', listener: (event: EscapeEvent) => void, capture: boolean): void;
}

/**
 * On the web, Escape calls `onEscape` wherever focus is, and nothing else: a sheet around what it closes stays open. Leave
 * `onEscape` out while there's nothing to close.
 */
export const useEscape = (onEscape: (() => void) | undefined) => {
  const latest = useRef(onEscape);
  latest.current = onEscape;
  const active = !!onEscape;
  useEffect(() => {
    // Reflect.get type-checks with and without the DOM types, so apps with either can compile the source.
    const doc: DocumentLike | undefined = IS_WEB ? Reflect.get(globalThis, 'document') : undefined;
    if (!active || !doc) return;
    const onKeyDown = (e: EscapeEvent) => {
      if (e.key !== KEY.escape) return;
      e.preventDefault();
      e.stopPropagation();
      swallowKeyUp();
      latest.current?.();
    };
    // On the way down, before the field or list that has focus.
    doc.addEventListener('keydown', onKeyDown, true);
    return () => doc.removeEventListener('keydown', onKeyDown, true);
  }, [active]);
};
