import { type RefObject, useEffect, useRef } from 'react';

/** The few DOM members this needs; the library is typed without the DOM. */
interface ResetEvent {
  target: unknown;
  defaultPrevented: boolean;
}
interface InForm {
  form?: unknown;
  getRootNode: () => Record<'addEventListener' | 'removeEventListener', (type: 'reset', listener: (e: ResetEvent) => void) => void>;
}

/**
 * The web: runs `onReset` when the form of the input in `ref` is reset. It listens at the top of the page (or of the shadow root), after
 * the app's own `onReset`, which may cancel it.
 */
export const useFormReset = (ref: RefObject<unknown>, onReset: (() => void) | undefined) => {
  const latest = useRef(onReset);
  latest.current = onReset;
  useEffect(() => {
    const root = (ref.current as InForm | null)?.getRootNode();
    const listener = (e: ResetEvent) => {
      if (!e.defaultPrevented && e.target === (ref.current as InForm | null)?.form) latest.current?.();
    };
    root?.addEventListener('reset', listener);
    return () => root?.removeEventListener('reset', listener);
  }, [ref]);
};
