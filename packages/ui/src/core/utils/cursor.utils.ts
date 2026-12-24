import { IS_WEB } from '@/core/core.constants';

export interface Held {
  currentTarget: unknown;
}

const ENDS = ['pointerup', 'pointercancel'];

const setCursor = (target: unknown, cursor: string) => {
  const { style } = target as { style?: { cursor: string } };
  if (style) style.cursor = cursor;
};

/** The hand closes while the mouse holds the surface, and opens wherever the button comes up, even off it, or when a scroll takes the touch. */
const onPointerDown = ({ currentTarget }: Held) => {
  setCursor(currentTarget, 'grabbing');
  const page = globalThis as unknown as Record<'addEventListener' | 'removeEventListener', (type: string, open: () => void) => void>;
  const open = () => {
    setCursor(currentTarget, '');
    for (const type of ENDS) page.removeEventListener(type, open);
  };
  for (const type of ENDS) page.addEventListener(type, open);
};

/** Spread on a surface a mouse drags, over `cs.grab`: an open hand that closes while it holds. */
export const GRAB_HAND = IS_WEB ? { onPointerDown } : null;
