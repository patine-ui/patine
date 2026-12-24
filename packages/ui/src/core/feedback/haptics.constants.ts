import type { ExpoHaptics, HapticName } from './feedback.types';

/** Each haptic as `expo-haptics` does it. */
export const EXPO_HAPTICS: Record<HapticName, (haptics: ExpoHaptics) => Promise<void>> = {
  selection: (haptics) => haptics.selectionAsync(),
  light: (haptics) => haptics.impactAsync(haptics.ImpactFeedbackStyle.Light),
  medium: (haptics) => haptics.impactAsync(haptics.ImpactFeedbackStyle.Medium),
  success: (haptics) => haptics.notificationAsync(haptics.NotificationFeedbackType.Success),
  error: (haptics) => haptics.notificationAsync(haptics.NotificationFeedbackType.Error),
};

export const HAPTICS_HINT = 'Patine: install expo-haptics to turn haptics on (npx expo install expo-haptics).';
