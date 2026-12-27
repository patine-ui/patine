import type { HapticName } from './feedback.types';

// Android's is pulse.android.ts. iOS has only one long buzz.
export const pulse = (_name: HapticName, _strength: number) => {};

export const CAN_PULSE = false;
