import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { TouchEventLike, TouchHost } from '@/overlays/sheet/sheet.types';
import { canScrollWithin } from '@/overlays/sheet/sheet.utils';
import { overflowOf } from './useSheetWheel';

/**
 * The web's touch drags on the sheet's content. The browser scrolls a list under the finger unless the first move is
 * cancelled, so who gets the drag is settled there: `true` in the returned ref means the sheet. A mouse still selects text.
 */
export const useSheetTouch = (
  sheetRef: RefObject<HostInstance | null>,
  active: boolean,
  claims: (dy: number, contentAtStart: boolean) => boolean
) => {
  const claimed = useRef(false);
  const latest = useRef(claims);
  latest.current = claims;

  useEffect(() => {
    const node = sheetRef.current as unknown as TouchHost | null;
    if (!IS_WEB || !active || !node) return;
    let from: { x: number; y: number } | null = null;
    const onStart = (e: TouchEventLike) => {
      const touch = e.touches[0];
      claimed.current = false;
      from = touch && e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onMove = (e: TouchEventLike) => {
      const touch = e.touches[0];
      if (from && touch) {
        const dy = touch.clientY - from.y;
        const dx = touch.clientX - from.x;
        if (!dx && !dy) return;
        from = null;
        claimed.current = Math.abs(dy) > Math.abs(dx) && latest.current(dy, !canScrollWithin(e.target, node, -1, overflowOf));
      }
      if (claimed.current && e.cancelable) e.preventDefault();
    };
    // A mouse drag after a touch asks too, and isn't the sheet's.
    const onEnd = () => {
      claimed.current = false;
    };
    node.addEventListener('touchstart', onStart, { passive: true });
    node.addEventListener('touchmove', onMove, { passive: false });
    node.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      node.removeEventListener('touchstart', onStart);
      node.removeEventListener('touchmove', onMove);
      node.removeEventListener('touchend', onEnd);
    };
  }, [active, sheetRef]);

  return claimed;
};
