import type { TooltipLook } from './tooltip.types';

export const DEFAULT_DELAY_MS = 500;
export const DEFAULT_SKIP_DELAY_MS = 300;
/** After a long press the tooltip stays this long. */
export const LONG_PRESS_HIDE_MS = 1500;
export const TOOLTIP_MAX_WIDTH = 280;
export const ESCAPE_KEY = 'Escape';

/** A small dark chip on a light screen, and the other way round. */
export const TOOLTIP_LOOK: TooltipLook = {
  background: 'text',
  foreground: 'background',
  radius: 'full',
  paddingX: 10,
  paddingY: 6,
  textSize: 'xs',
  sideOffset: 6,
};
