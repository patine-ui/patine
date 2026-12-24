import { Platform } from 'react-native';

import { PRESS_FEEL } from '@/core/animation/animation.constants';
import type { PressFeelOptions } from '@/core/core.types';
import type { StepperLook } from './field.types';

export const STEP_GLYPH = { [-1]: '−', 1: '+' } as const;

/** An outlined pill with 44pt buttons. */
export const STEPPER_LOOK: StepperLook = { height: 44, buttonWidth: 44, radius: 'full' };

/** A spin button. On iOS `slider`: VoiceOver's swipe up and down only steps what has its adjustable trait, which a spin button hasn't there. */
export const STEPPER_ROLE = Platform.select({ ios: 'slider', default: 'spinbutton' } as const);

/** The standard give, without the rise: the button is an end of the pill, which would cut it off. */
export const STEP_FEEL: PressFeelOptions = { rise: 0, lift: PRESS_FEEL.lift, give: PRESS_FEEL.give };

/** Text whose characters can be drawn one by one, so it can roll: not Hebrew, Arabic or anything else that joins or reorders. */
export const ROLLING_TEXT = /^[ -\u058F\u2000-\u22FF]*$/;

/** Holding a step button steps once, waits this long, then repeats at the interval, as UIStepper does. */
export const REPEAT_DELAY = 400;
export const REPEAT_INTERVAL = 80;

/** NumberField's step buttons: 32pt squares. */
export const STEP_SIZE = 32;

/** How many steps Page Up and Page Down take. */
export const PAGE_STEPS = 10;
