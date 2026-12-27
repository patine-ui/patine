import type { StepsLook } from './steps.types';

export const STEP_STATUS = {
  complete: 'complete',
  current: 'current',
  upcoming: 'upcoming',
  error: 'error',
} as const;

export const STEPS_VARIANT = {
  steps: 'steps',
  progress: 'progress',
} as const;

/** A done step gives under a press; its tint answers the mouse. */
export const STEP_FEEL = { rise: 0, lift: 0, give: 0.04 } as const;

export const STEPS_LOOK: StepsLook = { size: 28, connector: 2, upcomingFill: 'background' };

/** How much a phone's text size may enlarge the title of a step in a row. */
export const ACROSS_FONT_SCALE = 1.2;
