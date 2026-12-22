import type { RadioLook } from './radio.types';

/** 'card': each option in a bordered box, the chosen one tinted, for choices with a price or a description. */
export const RADIO_VARIANT = {
  default: 'default',
  card: 'card',
} as const;

/** How the circle answers, as Checkbox's box does: the whole row is the target, so it alone moves. */
export const CIRCLE_FEEL = { lift: 0.06, give: 0.12 } as const;

export const RADIO_LOOK: RadioLook = { size: 22, dot: 8, ringWidth: 1.5, offColor: 'outline' };
