import { useCallback, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

import { useMeasure } from '@/core/hooks/useMeasure';
import { aboveWindow } from '@/core/utils/window.utils';
import type { AnchorRect, FieldAnchor } from '@/overlays/sheet/sheet.types';

/** The field a dropdown opens from: attach `ref` to it and call `measure` on open. */
export const useAnchor = (): FieldAnchor => useBox(0);

/** What a modal over the whole screen draws in, to place a panel by an anchor in the app's window: the status bar is in it. */
export const useModalRoot = (): FieldAnchor => useBox(aboveWindow());

const useBox = (above: number): FieldAnchor => {
  const ref = useRef<HostInstance>(null);
  const [rect, setRect] = useState<AnchorRect | null>(null);

  const measureView = useMeasure();
  const measure = useCallback(() => measureView(ref.current, (box) => setRect({ ...box, y: box.y - above })), [measureView, above]);

  return {
    ref,
    rect,
    measure,
  };
};
