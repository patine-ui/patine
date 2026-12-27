import type { ExpoCall, HapticName } from './feedback.types';

export const EXPO_HAPTICS: Record<HapticName, ExpoCall> = {
  selection: ['selection'],
  light: ['impact', 'light'],
  medium: ['impact', 'medium'],
  success: ['notification', 'success'],
  error: ['notification', 'error'],
};

/** One step weaker and one stronger. The rest have none: nothing is under `selection`, and the phone makes `success` and `error` itself. */
export const EXPO_SOFTER: Partial<Record<HapticName, ExpoCall>> = {
  light: ['impact', 'soft'],
  medium: ['impact', 'light'],
};
export const EXPO_HARDER: Partial<Record<HapticName, ExpoCall>> = {
  selection: ['impact', 'light'],
  light: ['impact', 'medium'],
  medium: ['impact', 'heavy'],
};
/** Under the first it is a step weaker, over the second a step stronger. */
export const STRENGTH_STEPS = { softer: 1 / 3, harder: 2 / 3 } as const;

export const HAPTICS_HINT = 'Patine: install expo-haptics to turn haptics on.';
