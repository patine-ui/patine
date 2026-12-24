import type { FlipPart } from './flip.types';

/** How far past an end a flap gives, in flaps: 18 degrees. */
export const FLIP_GIVE = 0.1;

/** Let go faster than `turn`, in points a second, it goes on the way it was going; faster than `riffle` it runs on through several. */
export const FLIP_SPEED = { turn: 200, riffle: 500 } as const;

/** How long a flick runs on, in ms, when choosing where it lands. */
const FLICK_MS = 180;
/** No flap of a flick falls faster than this, in ms. */
const LEAST_MS = 60;

/** By itself it springs over up to `over` flaps. Further, it riffles, `ms` a flap, and only through the last `last`. */
export const RIFFLE = { over: 3, last: 4, ms: 90 } as const;

/** The face it is turning from: at 2.4, face 2. */
export const lowerFace = (at: number) => {
  'worklet';
  return Math.floor(at);
};

/** Where a finger has it: past the first and the last face it gives less and less. */
export const thumbedTo = (at: number, last: number) => {
  'worklet';
  const end = Math.min(last, Math.max(0, at));
  const over = Math.abs(at - end);
  return end + (Math.sign(at - end) * FLIP_GIVE * over) / (over + FLIP_GIVE);
};

interface LetGo {
  at: number;
  /** Points a millisecond, forward above 0 */
  speed: number;
  travel: number;
  last: number;
  most: number;
}

/** The face it rests on once a finger lets go. */
export const restingFace = ({ at, speed, travel, last, most }: LetGo) => {
  'worklet';
  const fast = Math.abs(speed) * 1000;
  let to = Math.round(at);
  if (fast > FLIP_SPEED.riffle) to = Math.round(at + Math.min(most, Math.max(-most, (speed * FLICK_MS) / travel)));
  else if (fast > FLIP_SPEED.turn) to = speed > 0 ? Math.ceil(at) : Math.floor(at);
  return Math.min(last, Math.max(0, to));
};

/** How long a flick over `flaps` takes, slowing down from the finger's own speed: a quadratic ease begins at twice its average. */
export const flickMs = (flaps: number, speed: number, travel: number) => {
  'worklet';
  const far = Math.abs(flaps);
  return Math.max(LEAST_MS * far, Math.min(2 * FLICK_MS, (2 * far * travel) / Math.abs(speed)));
};

/** Where a move by itself begins: a long one skips to its last flaps. */
export const riffleFrom = (at: number, to: number) => {
  'worklet';
  return Math.abs(to - at) > RIFFLE.last ? to - Math.sign(to - at) * RIFFLE.last : at;
};

/** The face whose flap came down between two frames, or null. Leaving a face is not landing on it. */
export const landedOn = (before: number, now: number) => {
  'worklet';
  if (now > before) return Math.floor(now) > Math.floor(before) ? Math.floor(now) : null;
  return Math.ceil(now) < Math.ceil(before) ? Math.ceil(now) : null;
};

/**
 * A half of a face, `past` flaps after the face is whole (-0.3: it is still coming down). The top half falls away as the next face
 * comes, the bottom half comes down as this one does, and between them they are the one flap: past a right angle each is on its other
 * side, and unseen.
 */
export const halfOf = (part: FlipPart, past: number) => {
  'worklet';
  const turning = part === 'top' ? past > 0 : past < 0;
  const turn = turning ? Math.min(0.5, Math.abs(past)) : 0;
  const shaded = turning || part === 'bottom';
  return {
    degrees: turn && turn * (part === 'top' ? -180 : 180),
    seen: turn < 0.5,
    /** The flap's own, and the one it throws on the half it lands on: darkest edge-on */
    shade: shaded && Math.abs(past) < 1 ? Math.sin(Math.abs(past) * Math.PI) : 0,
  };
};
