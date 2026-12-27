import { type Permission, PermissionsAndroid, Vibration } from 'react-native';

import type { HapticName } from './feedback.types';
import { scalePulses } from './haptics.utils';
import { ANDROID_PULSES, LEAST_PULSE, VIBRATE_PERMISSION } from './pulse.constants';

let allowed: Promise<boolean> | undefined;

/** Android closes an app that vibrates without the permission in its manifest, and no `catch` around the call would see it: ask first. */
const canVibrate = async () => {
  try {
    return await PermissionsAndroid.check(VIBRATE_PERMISSION as Permission);
  } catch {
    return false;
  }
};

/** The phone's plain vibration, kept short. Nothing in an app whose manifest lacks the VIBRATE permission. */
export const pulse = async (name: HapticName, strength: number) => {
  allowed ??= canVibrate();
  if (await allowed) Vibration.vibrate(scalePulses(ANDROID_PULSES[name], strength, { least: LEAST_PULSE, waits: true }));
};

export const CAN_PULSE = true;
