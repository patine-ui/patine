import { Platform } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { DefaultPlayers, ExpoHaptics } from './feedback.types';
import { HAPTICS_HINT } from './haptics.constants';
import { expoCallOf } from './haptics.utils';
import { CAN_PULSE, pulse } from './pulse';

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

export const defaultPlayers: DefaultPlayers = {
  playHaptic: async (name, { strength }) => {
    if (!expo) {
      if (!hinted) console.log(HAPTICS_HINT);
      hinted = true;
      pulse(name, strength);
      return;
    }
    const [call, how] = expoCallOf(name, strength);
    try {
      await expo[`${call}Async`](how);
    } catch {
      // Not in this build of the app.
    }
  },
  // An iPad has no motor, whatever the package says.
  canPlayHaptics: () => (expo ? !(Platform as { isPad?: boolean }).isPad : CAN_PULSE),
};

export const prepare = () => {};
