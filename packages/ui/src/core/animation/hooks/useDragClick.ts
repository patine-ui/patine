import { type RefObject, useEffect, useMemo, useRef } from 'react';
import type { HostInstance } from 'react-native';

interface Click {
  preventDefault: () => void;
  stopPropagation: () => void;
}

type ClickListen = (type: 'click', listener: (event: Click) => void, capture: boolean) => void;

/** The surface's element on the web, which React Native's types don't know. */
interface ClickSurface {
  addEventListener?: ClickListen;
  removeEventListener: ClickListen;
}

/**
 * Swallows the click a browser sends when a drag ends, which would press what the drag began on. `hold` as the drag begins,
 * `release` as it's let go. A phone cancels the press by itself.
 */
export const useDragClick = (node: RefObject<HostInstance | null>, enabled: boolean) => {
  const dragged = useRef(false);

  useEffect(() => {
    const surface = node.current as unknown as ClickSurface | null;
    if (!enabled || !surface?.addEventListener) return;
    const onClick = (event: Click) => {
      if (!dragged.current) return;
      event.preventDefault();
      event.stopPropagation();
    };
    surface.addEventListener('click', onClick, true);
    return () => surface.removeEventListener('click', onClick, true);
  }, [enabled, node]);

  return useMemo(
    () => ({
      hold: () => {
        dragged.current = true;
      },
      // The click comes right after the mouse-up, so it's still held for it.
      release: () => {
        setTimeout(() => {
          dragged.current = false;
        }, 0);
      },
    }),
    []
  );
};
