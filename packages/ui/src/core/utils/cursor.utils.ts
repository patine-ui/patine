import { IS_WEB } from '@/core/core.constants';

export interface Held {
  currentTarget: unknown;
}

const setCursor = (target: unknown, cursor: string) => {
  const { style } = target as { style?: { cursor: string } };
  if (style) style.cursor = cursor;
};

/** The hand closes while the mouse holds the surface, and opens wherever the button comes up, even off it. */
const onPointerDown = ({ currentTarget }: Held) => {
  setCursor(currentTarget, 'grabbing');
  const page = globalThis as unknown as { addEventListener: (type: string, open: () => void, options: { once: boolean }) => void };
  page.addEventListener('pointerup', () => setCursor(currentTarget, ''), { once: true });
};

/** Spread on a surface a mouse drags, over `cs.grab`: an open hand that closes while it holds. */
export const GRAB_HAND = IS_WEB ? { onPointerDown } : null;
