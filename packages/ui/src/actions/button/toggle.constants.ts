import type { ToggleLook } from './toggle.types';

export const TOGGLE_VARIANT = {
  default: 'default',
  outline: 'outline',
} as const;

/** Clear until pressed, then a soft primary tint. */
export const TOGGLE_LOOK: ToggleLook = { onFill: 'primaryMuted', onText: 'primary' };

/** Buttons' border width, which joined buttons overlap so two edges read as one. */
export const BUTTON_BORDER = 1;

/** Variants drawn as a solid fill, which need FILLED_DIVIDER when joined. */
export const FILLED_VARIANTS: readonly string[] = ['default', 'destructive'];
