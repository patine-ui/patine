export type SoundWave = 'sine' | 'triangle' | 'square' | 'noise';

/** One layer of a sound. Times in milliseconds, pitches in hertz. */
export interface SoundVoice {
  wave: SoundWave;
  /** The pitch it starts at; for noise, where its brightness is cut */
  from: number;
  /** The pitch it glides to. Default: stays at `from` */
  to?: number;
  /** When it starts. Default 0 */
  at?: number;
  /** How long it takes to reach full volume. Default 2 */
  attack?: number;
  /** How long it rings before it's gone */
  decay: number;
  /** 0 to 1 */
  gain: number;
}

export type SoundName =
  | 'tap'
  | 'tick'
  | 'pop'
  | 'on'
  | 'off'
  | 'select'
  | 'success'
  | 'error'
  | 'delete'
  | 'swipe'
  | 'snap'
  | 'lift'
  | 'drop'
  | 'coin'
  | 'send';

export interface PlayOptions {
  /** 0 to 1. Default 1 */
  volume?: number;
  /** Playback speed: 1.06 is a semitone up. A rising row of ticks tells a hand it's going up. Default 1 */
  rate?: number;
}

/** What plays a sound on this platform: the samples are mono, between -1 and 1, at `SAMPLE_RATE`. */
export type SoundPlayer = (name: SoundName, samples: () => Float32Array, options: PlayOptions) => void;

/** What a phone can do under a finger. The names match expo-haptics, so an app's adapter is one line each. */
export type HapticName = 'selection' | 'light' | 'medium' | 'success' | 'error';

/** The part of `expo-haptics` the library calls. Written out here: the package is the app's to install, not ours. */
export interface ExpoHaptics {
  selectionAsync: () => Promise<void>;
  impactAsync: (style: string) => Promise<void>;
  notificationAsync: (type: string) => Promise<void>;
  ImpactFeedbackStyle: Record<'Light' | 'Medium', string>;
  NotificationFeedbackType: Record<'Success' | 'Error', string>;
}

/**
 * What just happened, in a component's own words. Each has one sound and one haptic, so a tick in a wheel and a tick in a
 * slider are the same tick.
 */
export type FeedbackEvent =
  /** Something was pressed */
  | 'press'
  /** A value, a row or a step passed under the finger */
  | 'tick'
  /** It came to rest in a notch: a wheel let go of, a slider on a mark, a handle in its place */
  | 'detent'
  /** A switch or a checkbox turned on, or off */
  | 'on'
  | 'off'
  /** One of several was picked */
  | 'select'
  /** Something appeared: a chip was added, a pull is far enough */
  | 'pop'
  /** Something opened or was picked up, or closed or was put down */
  | 'lift'
  | 'drop'
  /** Something was thrown aside, or removed */
  | 'dismiss'
  | 'delete'
  | 'send'
  | 'success'
  | 'error';

export interface FeedbackOptions {
  /** Default true */
  sound?: boolean;
  /** How loud, 0 to 1, on top of each sound's own quietness. Default 1 */
  volume?: number;
  /** Default true, where there is something to do it with */
  haptics?: boolean;
  /** Plays a sound on iOS and Android, where React Native has no mixer: hand it expo-audio, fed by `toWav`. On the web it replaces the browser's own mixer */
  playSound?: SoundPlayer;
  /** Does the haptics in place of the library's own: `expo-haptics` where the app has it, else short pulses on Android and nothing on iOS; the browser's vibration on the web */
  playHaptic?: (name: HapticName) => void;
}
