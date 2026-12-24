import { IS_WEB } from '@/core/core.constants';
import type { ExpoHaptics, FeedbackOptions } from './feedback.types';
import { EXPO_HAPTICS, HAPTICS_HINT } from './haptics.constants';
import { pulse } from './pulse';

/**
 * Metro forgives a missing package only when its `require` sits directly inside a `try`. It is asked for as this file loads, not
 * during a press: were the package to throw while loading then, Metro would report a crash past our `catch`.
 */
declare const require: (name: 'expo-haptics') => ExpoHaptics;

let expo: ExpoHaptics | undefined;
try {
  expo = require('expo-haptics');
} catch {}

let hinted = !__DEV__ || IS_WEB;

export const defaultPlayers: Pick<FeedbackOptions, 'playSound' | 'playHaptic'> = {
  playHaptic: async (name) => {
    if (!expo) {
      if (!hinted) console.log(HAPTICS_HINT);
      hinted = true;
      pulse(name);
      return;
    }
    const [call, how] = EXPO_HAPTICS[name];
    try {
      await expo[`${call}Async`](how);
    } catch {
      // Not in this build of the app.
    }
  },
};

export const prepare = () => {};
