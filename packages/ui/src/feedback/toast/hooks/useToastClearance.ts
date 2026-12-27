import { type RefObject, useEffect, useRef, useState } from 'react';
import { type HostInstance, useWindowDimensions } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { useMeasure } from '@/core/hooks/useMeasure';
import { TOAST_FOLLOW_MS } from '@/feedback/toast/toast.constants';
import type { ToastInsets } from '@/feedback/toast/toast.types';
import { getAppInsets, getClearance } from '@/feedback/toast/toast.utils';

/**
 * Keeps a second Toaster's toasts on screen where its box runs past the window, such as in a block inside a scrolling page:
 * the insets that bring them back in, clear of the app Toaster's safe area. Measured when a toast appears, and again once a
 * scroll comes to rest. The web needs none of it: there the toaster can be `position: 'fixed'`.
 */
export const useToastClearance = (view: RefObject<HostInstance | null>, insets: ToastInsets, active: boolean): ToastInsets => {
  const measure = useMeasure();
  const { height } = useWindowDimensions();
  const [clearance, setClearance] = useState({ top: 0, bottom: 0 });
  const own = useRef(insets);
  own.current = insets;
  useEffect(() => {
    if (!active || IS_WEB) return;
    let lastY: number | undefined;
    const check = () =>
      measure(view.current, (box) => {
        const resting = lastY === undefined || lastY === box.y;
        lastY = box.y;
        if (!resting) return;
        const next = getClearance(box, height, { ...getAppInsets(), ...own.current });
        setClearance((prev) => (prev.top === next.top && prev.bottom === next.bottom ? prev : next));
      });
    check();
    const timer = setInterval(check, TOAST_FOLLOW_MS);
    return () => clearInterval(timer);
  }, [active, height, measure, view]);
  return {
    ...insets,
    top: Math.max(insets.top ?? 0, clearance.top),
    bottom: Math.max(insets.bottom ?? 0, clearance.bottom),
  };
};
