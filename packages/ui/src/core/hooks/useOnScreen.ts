import { type RefObject, useEffect, useRef, useState } from 'react';
import { Dimensions, type HostInstance } from 'react-native';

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

/** How often a phone looks where its pieces are: nothing there tells of a piece that a scroll took away. */
export const LOOK_MS = 250;

type Look = () => void;
const looks = new Set<Look>();
let looking: ReturnType<typeof setInterval> | undefined;

/** One clock for all of them, and none when there are none. */
const lookOften = (look: Look) => {
  looks.add(look);
  looking ??= setInterval(() => {
    for (const each of looks) each();
  }, LOOK_MS);
  return () => {
    looks.delete(look);
    if (looks.size) return;
    clearInterval(looking);
    looking = undefined;
  };
};

/**
 * Whether a piece can be seen: in the window, and the tab in front. A piece that moves by itself stops its clock while this is
 * false, so a long page of them costs what the visible ones cost. On iOS it matters more than that: a canvas drawn over and over
 * where nobody sees it can hold the whole app still for a second.
 */
export const useOnScreen = (): { ref: RefObject<HostInstance | null>; onScreen: boolean } => {
  const ref = useRef<HostInstance>(null);
  const [inView, setInView] = useState(true);
  const [tabShown, setTabShown] = useState(() => !browser().document?.hidden);

  useEffect(() => {
    if (IS_WEB) return;
    const look = () =>
      ref.current?.measureInWindow((x, y, width, height) => {
        const window = Dimensions.get('window');
        // One with no size isn't laid out yet, or was never meant to be measured.
        setInView(!width || !height || (x < window.width && x + width > 0 && y < window.height && y + height > 0));
      });
    look();
    return lookOften(look);
  }, []);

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
