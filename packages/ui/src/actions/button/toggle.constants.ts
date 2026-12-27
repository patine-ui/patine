import type { ToggleLook } from './toggle.types';

export const TOGGLE_VARIANT = {
  default: 'default',
  outline: 'outline',
} as const;

/** Pressed, it's SegmentedControl's selected thumb: a raised neutral fill under full ink. Not pressed, its label steps back. */
export const TOGGLE_LOOK: ToggleLook = { onFill: 'ripple', onText: 'text', offText: 'textSecondary' };

/** Buttons' border width, which joined buttons overlap so two edges read as one. */
export const BUTTON_BORDER = 1;

/** Variants drawn as a solid fill, which need FILLED_DIVIDER when joined. */
export const FILLED_VARIANTS: readonly string[] = ['default', 'destructive'];
