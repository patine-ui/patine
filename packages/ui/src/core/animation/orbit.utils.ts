/** How hard the ink swings: it runs this much slower over the top, and this much faster through the bottom, than its mean. */
const SWING = 0.55;

/** Its trail, in turns: at its slowest over the top, and at its fastest through the bottom. */
const LENGTH = { min: 0.12, max: 0.38 } as const;

const TURN = 2 * Math.PI;

/** Where the head is on its orbit at `t`, 0 to 1 of a lap, in turns clockwise from the top. */
export const orbitHead = (t: number) => {
  'worklet';
  return t - (SWING / TURN) * Math.sin(TURN * t);
};

/** How fast it runs there, as a share of its mean speed: heavy over the top, fast through the bottom. */
export const orbitSpeed = (t: number) => {
  'worklet';
  return 1 - SWING * Math.cos(TURN * t);
};

/** How long its trail is there, in turns: as long as it is fast. The tail never moves backward. */
export const orbitLength = (t: number) => {
  'worklet';
  return LENGTH.min + ((LENGTH.max - LENGTH.min) * (orbitSpeed(t) - 1 + SWING)) / (2 * SWING);
};
