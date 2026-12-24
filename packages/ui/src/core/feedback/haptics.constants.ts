import type { ExpoCall, HapticName } from './feedback.types';

export const EXPO_HAPTICS: Record<HapticName, ExpoCall> = {
  selection: ['selection'],
  light: ['impact', 'light'],
  medium: ['impact', 'medium'],
  success: ['notification', 'success'],
  error: ['notification', 'error'],
};

export const HAPTICS_HINT = 'Patine: install expo-haptics to turn haptics on.';
