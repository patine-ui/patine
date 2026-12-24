import type { FeedbackOptions } from './feedback.types';
import { prepare } from './player';

let options: FeedbackOptions = {};

/** Sounds wait to be asked for: people don't expect a web page to click, and a phone has no player until the app hands it one. */
export const isSoundOn = () => options.sound ?? options.playSound !== undefined;

/**
 * Turns sounds and haptics on or off for the whole app, or hands them their players. Only what you name changes, and `undefined` puts
 * one back to its default, so a mute button never drops the players. `PatineProvider`'s `feedback` calls it.
 */
export const setFeedback = (next: FeedbackOptions) => {
  options = { ...options, ...next };
  if (isSoundOn()) prepare();
};

/** What sounds and haptics are set to now. */
export const getFeedback = () => options;
