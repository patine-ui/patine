import type { SoundName, SoundVoice } from './feedback.types';

/** The same sound again sooner than this is dropped: a fast drag asks for hundreds of ticks a second. */
export const MIN_GAP_MS = 28;

/**
 * Short, dry and quiet, like a well made switch: an interface sound is felt more than heard. The more often one
 * is heard the quieter it is: a tick and a press well under a success. Measure a new one against the others as an ear hears it.
 */
export const SOUNDS: Record<SoundName, SoundVoice[]> = {
  tap: [
    { wave: 'sine', from: 880, to: 560, decay: 45, gain: 0.34 },
    { wave: 'noise', from: 5000, decay: 8, gain: 0.17 },
  ],
  tick: [
    { wave: 'sine', from: 2300, to: 1900, decay: 14, gain: 0.26, attack: 0.5 },
    { wave: 'noise', from: 7000, decay: 4, gain: 0.15, attack: 0.5 },
  ],
  pop: [{ wave: 'sine', from: 300, to: 760, decay: 70, gain: 0.55 }],
  on: [{ wave: 'triangle', from: 520, to: 790, decay: 70, gain: 0.36 }],
  off: [{ wave: 'triangle', from: 760, to: 480, decay: 70, gain: 0.32 }],
  select: [
    { wave: 'sine', from: 1180, decay: 40, gain: 0.24 },
    { wave: 'sine', from: 1770, at: 28, decay: 60, gain: 0.21 },
  ],
  // A knuckle on wood: low, short and with no pitch to it, beside `select`, which rings.
  dull: [
    { wave: 'sine', from: 210, to: 150, decay: 55, gain: 0.55, attack: 1 },
    { wave: 'noise', from: 900, decay: 14, gain: 0.3, attack: 0.5 },
  ],
  success: [
    { wave: 'sine', from: 659, decay: 130, gain: 0.25 },
    { wave: 'sine', from: 880, at: 85, decay: 150, gain: 0.25 },
    { wave: 'sine', from: 1319, at: 170, decay: 320, gain: 0.24 },
    { wave: 'triangle', from: 2637, at: 170, decay: 200, gain: 0.05 },
  ],
  error: [
    { wave: 'triangle', from: 230, to: 170, decay: 130, gain: 0.5 },
    { wave: 'triangle', from: 210, to: 150, at: 115, decay: 170, gain: 0.5 },
  ],
  delete: [
    { wave: 'noise', from: 1800, to: 260, decay: 180, gain: 0.42, attack: 6 },
    { wave: 'sine', from: 300, to: 90, decay: 170, gain: 0.32 },
  ],
  swipe: [{ wave: 'noise', from: 900, to: 4200, decay: 130, gain: 0.9, attack: 30 }],
  snap: [
    { wave: 'noise', from: 6000, decay: 7, gain: 0.24, attack: 0.5 },
    { wave: 'sine', from: 1500, to: 900, decay: 32, gain: 0.32 },
  ],
  lift: [{ wave: 'sine', from: 400, to: 640, decay: 85, gain: 0.35, attack: 8 }],
  drop: [
    { wave: 'sine', from: 480, to: 170, decay: 110, gain: 0.35 },
    { wave: 'noise', from: 3000, decay: 10, gain: 0.14 },
  ],
  coin: [
    { wave: 'square', from: 988, decay: 70, gain: 0.06 },
    { wave: 'square', from: 1319, at: 62, decay: 330, gain: 0.06 },
    { wave: 'sine', from: 1319, at: 62, decay: 330, gain: 0.12 },
  ],
  send: [
    { wave: 'sine', from: 480, to: 1500, decay: 170, gain: 0.28, attack: 12 },
    { wave: 'noise', from: 900, to: 4200, decay: 150, gain: 0.36, attack: 30 },
  ],
};
