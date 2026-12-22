import type { SwitchLook } from './switch.types';

export const SWITCH_LOOK: SwitchLook = {
  trackWidth: 48,
  trackHeight: 28,
  thumb: 22,
  spinner: 12,
  spinnerStroke: 2,
  spinnerOff: 'textSecondary',
};

/** How the thumb answers: under a mouse it leans this many points toward the side a press sends it to, and it stretches while held. */
export const THUMB_FEEL = { lean: 2, stretch: 0.12 } as const;

/** One turn of the loading spinner, in ms. */
export const SWITCH_SPIN_MS = 800;
