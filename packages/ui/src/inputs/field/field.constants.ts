import type { StepperLook } from './field.types';

export const STEP_GLYPH = { [-1]: '−', 1: '+' } as const;

/** An outlined pill with 44pt buttons. */
export const STEPPER_LOOK: StepperLook = { height: 44, buttonWidth: 44, radius: 'full' };

/** Holding a step button steps once, waits this long, then repeats at the interval, as UIStepper does. */
export const REPEAT_DELAY = 400;
export const REPEAT_INTERVAL = 80;

/** NumberField's step buttons: 32pt squares. */
export const STEP_SIZE = 32;
