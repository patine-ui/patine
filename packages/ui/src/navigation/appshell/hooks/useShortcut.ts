import { useEffect, useRef } from 'react';

import { IS_WEB } from '@/core/core.constants';
import { matchesShortcut } from '@/navigation/appshell/appshell.utils';

interface KeyEvent {
  key?: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  defaultPrevented: boolean;
  target: unknown;
  preventDefault: () => void;
}
// Method syntax on purpose: TypeScript checks it bivariantly, so the DOM's Document (where present) fits this shape.
interface DocumentLike {
  addEventListener(type: 'keydown', listener: (event: KeyEvent) => void): void;
  removeEventListener(type: 'keydown', listener: (event: KeyEvent) => void): void;
}

/** On the web, runs `onPress` on a shortcut anywhere on the page, but in rich text, where the same keys are often its own. */
export const useShortcut = (shortcut: string | false, onPress: (() => void) | undefined) => {
  const latest = useRef(onPress);
  latest.current = onPress;
  const active = !!shortcut && !!onPress;
  useEffect(() => {
    const doc: DocumentLike | undefined = IS_WEB ? Reflect.get(globalThis, 'document') : undefined;
    if (!active || !shortcut || !doc) return;
    const onKeyDown = (e: KeyEvent) => {
      if (e.defaultPrevented || (e.target as { isContentEditable?: boolean } | null)?.isContentEditable) return;
      if (!matchesShortcut(e, shortcut)) return;
      e.preventDefault();
      latest.current?.();
    };
    doc.addEventListener('keydown', onKeyDown);
    return () => doc.removeEventListener('keydown', onKeyDown);
  }, [active, shortcut]);
};
