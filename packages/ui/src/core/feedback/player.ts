import { IS_WEB } from '@/core/core.constants';
import type { ExpoHaptics, FeedbackOptions, HapticName } from './feedback.types';
import { EXPO_HAPTICS, HAPTICS_HINT } from './haptics.constants';
import { pulse } from './pulse';

declare const require: (name: 'expo-haptics') => ExpoHaptics;

/** The app's `expo-haptics`, if it has one. Metro forgives a missing package only when its `require` sits directly inside a `try`. */
const findExpoHaptics = () => {
  try {
    return require('expo-haptics');
  } catch {
    return undefined;
  }
};

/** Looked for as this file loads: were the package to throw while loading during a press, Metro would report a crash past our `catch`. */
const expoHaptics = findExpoHaptics();

let hinted = false;

const hint = () => {
  if (hinted || !__DEV__ || IS_WEB) return;
  hinted = true;
  console.log(HAPTICS_HINT);
};

const playExpo = async (haptics: ExpoHaptics, name: HapticName) => {
  try {
    await EXPO_HAPTICS[name](haptics);
  } catch {
    // The app was built before expo-haptics was added, or the phone can't: there is nothing to feel, and no reason to stop a press.
  }
};

/**
 * Haptics go through the app's `expo-haptics`; without it Android gives short pulses and iOS stays still. React Native has no
 * sound of its own: a phone is silent until the app hands `PatineProvider` a `playSound`.
 */
export const defaultPlayers: Pick<FeedbackOptions, 'playSound' | 'playHaptic'> = {
  playHaptic: (name) => {
    if (expoHaptics) {
      void playExpo(expoHaptics, name);
      return;
    }
    hint();
    void pulse(name);
  },
};

/** Nothing to open ahead of time on a phone. */
export const prepare = () => {};
