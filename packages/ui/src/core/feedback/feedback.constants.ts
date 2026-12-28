import type { FeedbackEvent, FeedbackOptions, HapticName, SoundName } from './feedback.types';

/** Each event's sound, how loud it is among the others, and its haptic. The more often it happens, the quieter it is. */
export const EVENTS: Record<FeedbackEvent, { sound: SoundName; volume: number; haptic: HapticName }> = {
  press: { sound: 'tap', volume: 0.6, haptic: 'light' },
  tick: { sound: 'tick', volume: 0.8, haptic: 'selection' },
  detent: { sound: 'snap', volume: 0.6, haptic: 'light' },
  on: { sound: 'on', volume: 0.8, haptic: 'light' },
  off: { sound: 'off', volume: 0.8, haptic: 'light' },
  select: { sound: 'select', volume: 0.6, haptic: 'selection' },
  stay: { sound: 'dull', volume: 0.6, haptic: 'selection' },
  pop: { sound: 'pop', volume: 0.6, haptic: 'light' },
  lift: { sound: 'lift', volume: 0.6, haptic: 'light' },
  drop: { sound: 'drop', volume: 0.6, haptic: 'light' },
  dismiss: { sound: 'swipe', volume: 0.6, haptic: 'light' },
  delete: { sound: 'delete', volume: 0.3, haptic: 'medium' },
  send: { sound: 'send', volume: 0.7, haptic: 'light' },
  success: { sound: 'success', volume: 0.7, haptic: 'success' },
  error: { sound: 'error', volume: 0.7, haptic: 'error' },
};

/** Samples a second in the library's sounds. Here, not beside them: the browser's player is read by every import, the sounds aren't. */
export const SAMPLE_RATE = 22050;

/** How loud an app's sounds are until it says: quiet, so nobody is startled by a button. */
export const DEFAULT_VOLUME = 0.3;

/** How strong an app's haptics are until it says: each as it was made. */
export const DEFAULT_STRENGTH = 0.5;

/** `feedback={false}`. */
export const SILENT: FeedbackOptions = { sound: false, haptics: false };

/** Ticks closer together than this, in ms, are a fast spin and play quieter. */
export const FAST_TICK_MS = 45;
export const FAST_TICK_VOLUME = 0.55;

/** How much a tick's pitch climbs from the start of a scale to its end: a hand hears which way it goes. */
export const TICK_PITCH = { low: 0.85, span: 0.4 } as const;

export const STEP_PITCH = { up: 1.14, down: 0.9 } as const;

/** Haptics closer together than this, in ms, run into one buzz. */
export const HAPTIC_GAP_MS = 40;

/** Each haptic as a browser's vibration, in ms: on, off, on. */
export const VIBRATIONS: Record<HapticName, number | number[]> = {
  selection: 4,
  light: 8,
  medium: 14,
  success: [10, 60, 16],
  error: [16, 50, 16, 50, 16],
};

/** No shorter than the lightest of them, however weak: much shorter, a motor doesn't move. */
export const LEAST_VIBRATION = 4;

/** How it went is told once: a button and the toast it brings both say it, and only the first within this time is heard and felt. */
export const NEWS_GAP_MS = 1000;
