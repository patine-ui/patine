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

export const STEPS_LOOK: StepsLook = { size: 28, connector: 2, upcomingFill: 'background' };
