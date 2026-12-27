import type { SoundVoice } from './feedback.types';

/** However many are heard already, a new one keeps this much of itself: every press has its own sound. */
const LEAST = 0.35;

interface Ringing {
  from: number;
  ms: number;
  loud: number;
}

/** How long a sound rings, in ms. */
export const lengthOf = (voices: SoundVoice[]) => Math.max(0, ...voices.map(({ at = 0, decay }) => at + decay));

/**
 * Keeps sounds heard at once from adding up to a jump: together they stay about as loud as one at `full`. A new one takes the room
 * that those still ringing leave, so one alone, or two quiet ones, are never touched.
 */
export const createMix = () => {
  let ringing: Ringing[] = [];
  return (loud: number, full: number, ms: number, now: number) => {
    ringing = ringing.filter(({ from, ms: length }) => now >= from && now - from < length);
    const taken = ringing.reduce((sum, each) => sum + each.loud * (1 - (now - each.from) / each.ms), 0);
    const heard = Math.max(loud * LEAST, Math.min(loud, full - taken));
    ringing.push({ from: now, ms, loud: heard });
    return heard;
  };
};
