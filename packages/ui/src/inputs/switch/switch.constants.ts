import type { SwitchLook } from './switch.types';

export const SWITCH_LOOK: SwitchLook = {
  trackWidth: 48,
  trackHeight: 28,
  thumb: 22,
  spinner: 12,
  spinnerOff: 'textSecondary',
};

/** How the thumb answers: under a mouse it leans this many points toward the side a press sends it to, and it stretches while held. */
export const THUMB_FEEL = { lean: 2, stretch: 0.12 } as const;

/** How far a finger moves before the thumb comes with it: under this it's a press. */
export const DRAG_SLOP = 4;

/** How long a flick runs on, in ms, when choosing the side it lands on. */
export const FLICK_MS = 80;
