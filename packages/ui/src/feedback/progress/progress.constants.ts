import type { ProgressLook } from './progress.types';

export const PROGRESS_LOOK: ProgressLook = {
  height: 8,
  fill: 'primary',
  track: 'fill',
  danger: 'danger',
  /** Critically damped, and not the theme's: a bar that passes its value has lied. */
  spring: { mass: 1, stiffness: 120, damping: 22 },
  stallMs: 2500,
  stallOpacity: 0.55,
  /** With reduce motion, in place of the breath and of the stroke that runs. */
  stallStill: 0.7,
  unknownStill: 0.5,
  /** How much taller the track is as the bar lands on its end. */
  thump: 0.3,
};

export const CIRCLE_SIZE = 48;

/** A ring smaller than this has no room for a mark. */
export const CORE_FROM = 32;

/** The amount is gone in this long before the mark comes in its place, and waits this long for the mark to leave, in ms. */
export const TEXT_OUT_MS = 120;
export const MARK_OUT_MS = 220;
