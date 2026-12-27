import { type Ref, useCallback, useLayoutEffect, useRef } from 'react';
import type { HostInstance } from 'react-native';

const ARIA_DISABLED = 'aria-disabled';

interface AttributeHost {
  setAttribute: (name: string, value: string) => void;
  removeAttribute: (name: string) => void;
}

/**
 * Says on the web that a pressable is off while it keeps focus, as a button at work does. React Native Web's Pressable writes
 * `aria-disabled` from `disabled` alone, which takes focus away, so this writes it on the element. Put the ref it returns on
 * the pressable: it hands the element on to `ref`.
 */
export const useSaidDisabled = (said: boolean, disabled: boolean, ref: Ref<HostInstance> | undefined) => {
  const node = useRef<HostInstance | null>(null);
  const written = useRef(false);
  useLayoutEffect(() => {
    const had = written.current;
    written.current = said && !disabled;
    // Once it's really disabled, the Pressable has just written it itself.
    if (disabled || (!said && !had)) return;
    const element = node.current as unknown as AttributeHost | null;
    if (said) element?.setAttribute(ARIA_DISABLED, 'true');
    else element?.removeAttribute(ARIA_DISABLED);
  }, [said, disabled]);
  return useCallback(
    (next: HostInstance | null) => {
      node.current = next;
      if (typeof ref === 'function') ref(next);
      else if (ref) ref.current = next;
    },
    [ref]
  );
};
