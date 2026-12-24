import { type Ref, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

import { useMeasure } from '@/core/hooks/useMeasure';
import type { AnchorRect } from '@/overlays/sheet/sheet.types';

interface TriggerRect {
  wrapper: RefObject<HostInstance | null>;
  triggerRef: (el: HostInstance | null) => void;
  rect: AnchorRect | null;
}

/** Where a tooltip's trigger is, measured on every open. The trigger's own ref still gets it. */
export const useTriggerRect = (theirs: Ref<HostInstance> | undefined, open: boolean): TriggerRect => {
  // The trigger itself is measured, not the view around it: a trigger placed on its own (a floating button, absolutely
  // positioned) leaves that view empty at the parent's edge. The wrapper is the fallback for a child that doesn't pass refs.
  const wrapper = useRef<HostInstance>(null);
  const node = useRef<HostInstance | null>(null);
  const triggerRef = useCallback(
    (el: HostInstance | null) => {
      node.current = el;
      if (typeof theirs === 'function') theirs(el);
      else if (theirs) (theirs as { current: HostInstance | null }).current = el;
    },
    [theirs]
  );
  const measure = useMeasure();
  const [rect, setRect] = useState<AnchorRect | null>(null);
  useEffect(() => {
    if (open) measure(node.current ?? wrapper.current, setRect);
  }, [measure, open]);
  return {
    wrapper,
    triggerRef,
    rect,
  };
};
