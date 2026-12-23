import type { FeedbackOptions } from './feedback.types';

/**
 * React Native has no sound of its own, iOS has one long buzz and Android asks for a permission before it vibrates: a phone
 * stays quiet until the app hands `PatineProvider` its players.
 */
export const defaultPlayers: Pick<FeedbackOptions, 'playSound' | 'playHaptic'> = {};

/** Nothing to open ahead of time on a phone. */
export const prepare = () => {};
