import type { HapticName } from './feedback.types';

/** Android's is in `pulse.android.ts`. iOS has one long buzz of its own, which suits none of these: nothing is better. */
export const pulse = (_name: HapticName) => {};
