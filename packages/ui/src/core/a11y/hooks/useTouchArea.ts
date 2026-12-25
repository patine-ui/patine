import { type Ref, useCallback, useEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

import { type AreaNode, addTouchArea } from '@/core/a11y/touchArea.utils';

/** The 44pt touch area of a pressable on the web, while `on`. Put the ref it returns on it: it hands the element on to `ref`. */
export const useTouchArea = (on: boolean, ref: Ref<HostInstance> | undefined) => {
  const node = useRef<HostInstance | null>(null);
  useEffect(() => (on && node.current ? addTouchArea(node.current as unknown as AreaNode) : undefined), [on]);
  return useCallback(
    (next: HostInstance | null) => {
      node.current = next;
      if (typeof ref === 'function') ref(next);
      else if (ref) ref.current = next;
    },
    [ref]
  );
};
