import { type Ref, useCallback, useLayoutEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

type ButtonType = 'button' | 'submit' | 'reset';

const write = (node: HostInstance, type: ButtonType) => {
  (node as unknown as { type: string }).type = type;
};

/**
 * The web: makes the button a form's own. React Native Web writes `type="button"` on every button and takes no other, so it's set on
 * the element, where React leaves it: it writes only what changed since it last drew.
 */
export const useButtonType = (type: ButtonType, ref: Ref<HostInstance> | undefined) => {
  const latest = useRef(type);
  latest.current = type;
  const node = useRef<HostInstance | null>(null);
  const drawn = useRef<ButtonType>(type);
  useLayoutEffect(() => {
    const button = node.current;
    if (!button || drawn.current === type) return;
    // The browser reads the type after the press has been handled. A "Next" that turns into "Send" as it's pressed mustn't send yet.
    const later = setTimeout(() => {
      drawn.current = type;
      write(button, type);
    });
    return () => clearTimeout(later);
  }, [type]);
  return useCallback(
    (instance: HostInstance | null) => {
      // A new element, at first or when a theme or a link around it comes or goes, has React Native Web's own type. A new `ref` alone
      // brings the same one.
      if (instance && instance !== node.current) {
        node.current = instance;
        drawn.current = latest.current;
        write(instance, latest.current);
      }
      if (typeof ref === 'function') ref(instance);
      else if (ref) ref.current = instance;
    },
    [ref]
  );
};
