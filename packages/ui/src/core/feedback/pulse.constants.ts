import type { HapticName } from './feedback.types';

/**
 * Each haptic as Android's plain vibration, in ms: one pulse, or wait, on, off, on. React Native plays them at the phone's full
 * strength, so only their length tells them apart; much under 10 ms many motors don't move at all. Not yet tuned on a phone.
 */
export const ANDROID_PULSES: Record<HapticName, number | number[]> = {
  selection: 10,
  light: 15,
  medium: 25,
  success: [0, 15, 80, 25],
  error: [0, 25, 60, 25, 60, 25],
};

/** Shorter than this, in ms, many motors don't move. */
export const LEAST_PULSE = 8;

export const VIBRATE_PERMISSION = 'android.permission.VIBRATE';
