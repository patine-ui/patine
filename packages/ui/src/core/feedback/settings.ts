import type { FeedbackOptions } from './feedback.types';
import { defaultPlayers, prepare } from './player';

let options: FeedbackOptions = {};
const watchers = new Set<() => void>();

/** Sounds wait to be asked for: people don't expect a web page to click, and a phone has no player until the app hands it one. */
export const isSoundOn = () => options.sound ?? options.playSound !== undefined;

/**
 * Turns sounds and haptics on or off for the whole app, or hands them their players. Only what you name changes, and `undefined` puts
 * one back to its default, so a mute button never drops the players. `PatineProvider`'s `feedback` calls it.
 */
export const setFeedback = (next: FeedbackOptions) => {
  options = { ...options, ...next };
  if (isSoundOn()) prepare();
  for (const watcher of watchers) watcher();
};

/** Calls `onChange` after each `setFeedback`, whoever called it: `useSyncExternalStore(watchFeedback, getFeedback)`. Returns what stops it. */
export const watchFeedback = (onChange: () => void) => {
  watchers.add(onChange);
  return () => {
    watchers.delete(onChange);
  };
};

/** Whether there is anything to play a sound with: always in a browser, and on a phone once the app has a `playSound`. */
export const canPlaySounds = () => !!(options.playSound ?? defaultPlayers.playSound);

/** Whether this device can be felt, as far as it tells: not on a computer, an iPad, or an iPhone in an app without `expo-haptics`. */
export const canPlayHaptics = () => !!options.playHaptic || defaultPlayers.canPlayHaptics();

/** What sounds and haptics are set to now. */
export const getFeedback = () => options;
