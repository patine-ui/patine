import { DEFAULT_STRENGTH } from './feedback.constants';
import type { ExpoCall, HapticName } from './feedback.types';
import { EXPO_HAPTICS, EXPO_HARDER, EXPO_SOFTER, STRENGTH_STEPS } from './haptics.constants';

/** `expo-haptics` has steps and no scale: the one nearest to what was asked. */
export const expoCallOf = (name: HapticName, strength: number): ExpoCall => {
  const other = strength < STRENGTH_STEPS.softer ? EXPO_SOFTER : strength > STRENGTH_STEPS.harder ? EXPO_HARDER : undefined;
  return other?.[name] ?? EXPO_HAPTICS[name];
};

/** A vibration has a length and no strength. `pulses` is on, off, on, or with `waits` off, on, off; only what is on is scaled. */
export const scalePulses = (pulses: number | number[], strength: number, { least, waits = false }: { least: number; waits?: boolean }) => {
  const scale = (ms: number) => Math.max(least, Math.round((ms * strength) / DEFAULT_STRENGTH));
  if (typeof pulses === 'number') return scale(pulses);
  return pulses.map((ms, i) => ((i % 2 === 0) === waits ? ms : scale(ms)));
};
