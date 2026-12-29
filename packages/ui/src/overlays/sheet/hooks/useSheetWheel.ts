import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { WHEEL_IDLE_MS, WHEEL_THRESHOLD } from '@/overlays/sheet/sheet.constants';
import type { ScrollNode, WheelEventLike, WheelHost } from '@/overlays/sheet/sheet.types';
import { canScrollWithin, isInScroller } from '@/overlays/sheet/sheet.utils';

export const overflowOf = (node: ScrollNode) =>
  (globalThis as unknown as { getComputedStyle: (node: ScrollNode) => { overflowY: string } }).getComputedStyle(node).overflowY;

/** The web's wheel over the sheet: one step for each flick that starts where the content has no more to scroll that way. Over
 * content that scrolls, only wheeling up moves the sheet. */
export const useSheetWheel = (sheetRef: RefObject<HostInstance | null>, active: boolean, onStep: (deltaY: number) => void) => {
  const latest = useRef(onStep);
  latest.current = onStep;

  useEffect(() => {
    const node = sheetRef.current as unknown as WheelHost | null;
    if (!IS_WEB || !active || !node) return;
    let total = 0;
    let locked = false;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEventLike) => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        locked = false;
        total = 0;
      }, WHEEL_IDLE_MS);
      if (canScrollWithin(e.target, node, e.deltaY, overflowOf)) {
        // This flick is the content's to its end: what's left of it there doesn't close the sheet.
        locked = true;
        return;
      }
      // The sheet owns this wheel: don't let the page behind it scroll too.
      e.preventDefault();
      // Scrolling past the end of a list is not asking to close it.
      if (locked || (e.deltaY > 0 && isInScroller(e.target, node, overflowOf))) return;
      total = Math.sign(total) === Math.sign(e.deltaY) ? total + e.deltaY : e.deltaY;
      if (Math.abs(total) < WHEEL_THRESHOLD) return;
      // Locked until the wheel goes quiet, so one flick (and its trackpad momentum) moves the sheet one step.
      locked = true;
      latest.current(total);
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearTimeout(idle);
      node.removeEventListener('wheel', onWheel);
    };
  }, [active, sheetRef]);
};
