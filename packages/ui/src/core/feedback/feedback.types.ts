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
  | 'dull'
  | 'success'
  | 'error'
  | 'delete'
  | 'swipe'
  | 'snap'
  | 'lift'
  | 'drop'
  | 'coin'
  | 'send';

/** A sound of your own, beside the library's: `playSound(sound)`. Keep it outside the component: it is made once and kept by its name. */
export interface CustomSound {
  /** A player may keep it by this, so no two sounds share one: `'receipt-tear'` */
  name: string;
  voices: SoundVoice[];
}

export interface PlayOptions {
  /** 0 to 1, of the app's volume. Default 1 */
  volume?: number;
  /** Playback speed: 1.06 is a semitone up. A rising row of ticks tells a hand it's going up. Default 1 */
  rate?: number;
}

export interface HapticOptions {
  /** 0 to 1, of the app's strength. Default 1 */
  strength?: number;
}

/** How one event is answered. */
export interface GiveOptions extends PlayOptions, HapticOptions {}

/** Does a haptic on this platform. `strength` is 0 to 1, the app's already in it: 0.5 is a haptic as it was made. */
export type HapticPlayer = (name: HapticName, options: Required<HapticOptions>) => void;

/**
 * What plays a sound on this platform: the samples are mono, between -1 and 1, at `SAMPLE_RATE`. The name is a `SoundName`, or that of a
 * `CustomSound`.
 */
export type SoundPlayer = (name: string, samples: () => Float32Array, options: PlayOptions) => void;

/** What a phone can do under a finger. The names match expo-haptics, so an app's adapter is one line each. */
export type HapticName = 'selection' | 'light' | 'medium' | 'success' | 'error';

/** A haptic as a call in `expo-haptics`, without its `Async`, and its strength or outcome. */
export type ExpoCall = [call: 'selection' | 'impact' | 'notification', how?: string];

/** The part of `expo-haptics` the library calls. Written out here: the package is the app's to install, not ours. */
export type ExpoHaptics = Record<`${ExpoCall[0]}Async`, (how?: string) => Promise<void>>;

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
  /** The picked one was pressed again: nothing changes */
  | 'stay'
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
  /** `true` turns sounds on in a browser. On iOS and Android they also need `playSound`. Default: off, and on once there is a `playSound` */
  sound?: boolean;
  /** How loud, 0 to 1, on top of each sound's own quietness. Default 0.3 */
  volume?: number;
  /** Default true, where there is something to do it with */
  haptics?: boolean;
  /**
   * How strong, 0 to 1. Default 0.5, each haptic as it was made; 0 is none. With `expo-haptics` it has three steps: under a third the
   * next one down, over two thirds the next one up, and `success` and `error` stay as they are. Elsewhere it is how long each pulse is
   */
  strength?: number;
  /** Plays a sound on iOS and Android, where React Native has no mixer: hand it expo-audio, fed by `toWav`. On the web it replaces the browser's own mixer */
  playSound?: SoundPlayer;
  /** Does the haptics in place of the library's own: `expo-haptics` where the app has it, else short pulses on Android and nothing on iOS; the browser's vibration on the web */
  playHaptic?: HapticPlayer;
}

/** What a part of the app may have of its own. */
export interface ScopedFeedback {
  /** False for no sounds here. True undoes a scope round it, and never the app's own */
  sound?: boolean;
  /** How loud, 0 to 1, in place of the app's `volume`. Default: the app's */
  volume?: number;
  /** False for no haptics here. True undoes a scope round it, and never the app's own */
  haptics?: boolean;
  /** How strong, 0 to 1, in place of the app's `strength`. Default: the app's */
  strength?: number;
}

/** What a platform plays with, until an app hands over its own. */
export interface DefaultPlayers extends Pick<FeedbackOptions, 'playSound' | 'playHaptic'> {
  canPlayHaptics: () => boolean;
}
