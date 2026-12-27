import { type RefObject, useEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

interface Page {
  hidden: boolean;
  addEventListener: (type: 'visibilitychange', onTab: () => void) => void;
  removeEventListener: (type: 'visibilitychange', onTab: () => void) => void;
}
interface Watcher {
  observe: (element: unknown) => void;
  disconnect: () => void;
}
interface Browser {
  document?: Page;
  IntersectionObserver?: new (onChange: (entries: { isIntersecting: boolean }[]) => void) => Watcher;
}

/** The browser's page and its observer, when there's a DOM. */
const browser = (): Browser => (IS_WEB ? (globalThis as Browser) : {});

/**
 * Whether a piece can be seen: in the window, and the tab in front. A piece that moves by itself stops its clock
 * while this is false, so a long page of them costs what the visible ones cost. On a phone a screen
 * that isn't shown isn't mounted, so it's always true there.
 */
export const useOnScreen = (): { ref: RefObject<HostInstance | null>; onScreen: boolean } => {
  const ref = useRef<HostInstance>(null);
  const [inView, setInView] = useState(true);
  const [tabShown, setTabShown] = useState(() => !browser().document?.hidden);

  useEffect(() => {
    const { document, IntersectionObserver } = browser();
    if (!ref.current || !document || !IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => setInView(entries[entries.length - 1]?.isIntersecting ?? true));
    observer.observe(ref.current);
    const onTab = () => setTabShown(!document.hidden);
    document.addEventListener('visibilitychange', onTab);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onTab);
    };
  }, []);

  return {
    ref,
    onScreen: inView && tabShown,
  };
};
