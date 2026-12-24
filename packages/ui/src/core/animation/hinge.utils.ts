import { clamp, clamp01 } from '@/core/utils/track.utils';

/** The eye's distance from the cover, in points. */
export const HINGE_PERSPECTIVE = 600;
/** How far a shut cover rises under a mouse, in degrees. */
const PEEK = 8;
/** The cover's shade when it stands edge-on, the most it gets. */
const SHADE = 0.18;
/** How much longer than the cover its shadow is while it stands up. */
const CAST = 0.35;
/** The cover's speed is worked out as if it leant at least this much: lying flat, a finger's smallest move is a huge turn. */
const LEAST_LEAN = 0.35;
/** An edge-on view is never exactly nothing: a phone can't undo a scale of 0 to place a touch. */
const THIN = 0.01;

/** Whether a cover this far up has caught: let go, it stays up, and what is under it can be touched. */
export const isLatched = (at: number, latchAt: number) => {
  'worklet';
  return at > latchAt;
};

interface Lid {
  /** The cover's length from its hinge */
  height: number;
  /** Degrees when open */
  angle: number;
}

const toRadians = (degrees: number) => {
  'worklet';
  return (degrees * Math.PI) / 180;
};

/**
 * Where the cover is, 0 to 1, once a finger on its free edge went `lift` points away from what it covers. The edge is under the finger at any
 * angle: seen from the front it is `cos` of the angle away from the hinge.
 */
export const liftedTo = (from: number, lift: number, { height, angle }: Lid) => {
  'worklet';
  const whole = toRadians(angle);
  const across = Math.cos(clamp01(from) * whole) - lift / height;
  return clamp01(Math.acos(clamp(across, -1, 1)) / whole);
};

/** A finger's speed along the screen, in points a ms, as the cover's own, in whole ways a ms. */
export const liftSpeed = (at: number, speed: number, { height, angle }: Lid) => {
  'worklet';
  const whole = toRadians(angle);
  return speed / (height * whole * Math.max(LEAST_LEAN, Math.sin(clamp01(at) * whole)));
};

/** The angle to draw, in degrees. A spring that goes past shut comes off the ground instead: the cover's one small bounce. */
export const angleOf = (at: number, hover: number, angle: number) => {
  'worklet';
  return Math.abs(at) * angle + PEEK * hover * (1 - clamp01(at));
};

/** How dark the cover is at an angle: most when it stands edge-on. */
export const shadeAt = (degrees: number) => {
  'worklet';
  return SHADE * Math.max(0, Math.sin(toRadians(degrees)));
};

/** How far from the hinge the cover's shadow reaches, as a share of its length: past the cover, then off with it. */
export const castAt = (degrees: number) => {
  'worklet';
  const lean = toRadians(degrees);
  return Math.max(THIN, Math.cos(lean) + CAST * Math.sin(lean));
};

/** How strong that shadow is: none under a shut cover, then fading as it goes up. */
export const castShown = (degrees: number, angle: number) => {
  'worklet';
  return clamp01(degrees / PEEK) * clamp01(1 - degrees / angle);
};

/** The cover seen from the front as a share of its length: below 0 it has gone over, past its hinge. */
export const seenAt = (degrees: number) => {
  'worklet';
  const seen = Math.cos(toRadians(degrees));
  return Math.abs(seen) < THIN ? THIN : seen;
};
