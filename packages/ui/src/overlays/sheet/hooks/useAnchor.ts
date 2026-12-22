import { useCallback, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

import { useMeasure } from '@/core/hooks/useMeasure';
import type { AnchorRect, FieldAnchor } from '@/overlays/sheet/sheet.types';

/** The field a dropdown opens from: attach `ref` to it and call `measure` on open. */
export const useAnchor = (): FieldAnchor => {
  const ref = useRef<HostInstance>(null);
  const [rect, setRect] = useState<AnchorRect | null>(null);

  const measureView = useMeasure();
  const measure = useCallback(() => measureView(ref.current, setRect), [measureView]);

  return {
    ref,
    rect,
    measure,
  };
};
