import type { ViewStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';

export interface Held {
  currentTarget: unknown;
  target?: unknown;
  nativeEvent?: object;
}

interface Holder {
  getAttribute?: (name: string) => string | null;
  setPointerCapture?: (pointerId: number) => void;
}

const ENDS = ['pointerup', 'pointercancel'];

const setCursor = (target: unknown, cursor: string) => {
  const { style } = target as { style?: { cursor: string } };
  if (style) style.cursor = cursor;
};

/**
 * Gesture Handler doesn't capture a mouse pressed on a `role="button"`, so a drag that ends off it, or off the frame it's in, would never
 * hear the mouse let go.
 */
const capture = ({ currentTarget, target, nativeEvent }: Held) => {
  const { pointerId } = (nativeEvent ?? {}) as { pointerId?: number };
  if (pointerId === undefined || (currentTarget as Holder).getAttribute?.('role') !== 'button') return;
  (target as Holder | undefined)?.setPointerCapture?.(pointerId);
};

/** The hand closes while the mouse holds the surface, and opens wherever the button comes up, even off it, or when a scroll takes the touch. */
const onPointerDown = (event: Held) => {
  capture(event);
  const { currentTarget } = event;
  const before = (currentTarget as { style?: { cursor: string } }).style?.cursor ?? '';
  // Held already, by another button or finger: the first one to end opens the hand.
  if (before === 'grabbing') return;
  setCursor(currentTarget, 'grabbing');
  const page = globalThis as unknown as Record<'addEventListener' | 'removeEventListener', (type: string, open: () => void) => void>;
  const open = () => {
    setCursor(currentTarget, before);
    for (const type of ENDS) page.removeEventListener(type, open);
  };
  for (const type of ENDS) page.addEventListener(type, open);
};

/** Spread on a surface a mouse drags, over `cs.grab`: an open hand that closes while it holds. */
export const GRAB_HAND = IS_WEB ? { onPointerDown } : null;

interface CursorSurface {
  style: ViewStyle | null;
  onPointerDown?: (event: Held) => void;
}

/** For a surface a mouse can drag: an open hand over it, a closed one while it's held. Put `style` and the handler on the view. */
export const GRAB_SURFACE: CursorSurface = {
  style: IS_WEB ? cs.grab : null,
  ...GRAB_HAND,
};

/** For a surface a mouse can press that isn't a button of its own. */
export const POINT_SURFACE: Pick<CursorSurface, 'style'> = { style: IS_WEB ? ({ cursor: 'pointer' } as object) : null };
