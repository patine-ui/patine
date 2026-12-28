import { AccessibilityInfo, type HostInstance } from 'react-native';

import { IS_ANDROID } from '@/core/core.constants';

/** A sheet opened this long after a press was opened by it. */
const PRESS_OPENS_MS = 1000;

// Weak: what was pressed last must not keep a closed screen in memory.
let last: { view: WeakRef<object>; at: number } | null = null;

/** Android has no focused element to ask for, as a page has: what was pressed stands in for it. */
export const rememberPress = (view: unknown) => {
  if (IS_ANDROID && view && typeof view === 'object') last = { view: new WeakRef(view), at: Date.now() };
};

/** What was pressed just now, so what opened whatever is opening. */
export const justPressed = () => (last && Date.now() - last.at < PRESS_OPENS_MS ? (last.view.deref() ?? null) : null);

/**
 * Moves Android's screen reader to `view`, a frame from now: React Native sends this at once but draws only when the task is over, so
 * what has just stopped being hidden would still count as hidden, and be passed over. Returns what calls it off.
 */
export const focusReader = (view: object) => {
  const frame = requestAnimationFrame(() => AccessibilityInfo.sendAccessibilityEvent(view as HostInstance, 'focus'));
  return () => cancelAnimationFrame(frame);
};
