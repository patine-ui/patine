import type { FeedbackOptions } from './feedback.types';
import { prepare } from './player';

let options: FeedbackOptions = {};

/**
 * Turns sounds and haptics on or off for the whole app, or hands them their players. Only what you name changes, and `undefined` puts
 * one back to its default, so a mute button never drops the players. `PatineProvider`'s `feedback` calls it.
 */
export const setFeedback = (next: FeedbackOptions) => {
  options = { ...options, ...next };
  if (options.sound !== false) prepare();
};

/** What sounds and haptics are set to now. */
export const getFeedback = () => options;
