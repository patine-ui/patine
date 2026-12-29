export const clamp = (n: number, min: number, max: number) => {
  'worklet';
  return Math.min(max, Math.max(min, n));
};

/** The value `t` (0 to 1) of the way between two. */
export const lerp = (from: number, to: number, t: number) => {
  'worklet';
  return from + (to - from) * t;
};

/** How far a finger that went `moved` has gone as a drag: less the first `slop` points, so nothing jumps by them. */
export const beyond = (moved: number, slop: number) => {
  'worklet';
  return moved - clamp(moved, -slop, slop);
};

export const clamp01 = (n: number) => {
  'worklet';
  return clamp(n, 0, 1);
};

/** Rounds away float noise, so 0.1 + 0.2 lands on 0.3. */
export const roundTo = (n: number, decimals: number) => Number(n.toFixed(decimals));

/** How many decimals a step has: 0.25 → 2, 5 → 0, 1e-7 → 7. */
export const stepDecimals = (step: number) => {
  const text = String(step);
  const exp = /e-(\d+)$/.exec(text);
  if (exp) return Number(exp[1]);
  return (text.split('.')[1] ?? '').length;
};

/** A value between 0 and 1 from a touch `at` along a length. */
export const toFraction = (at: number, length: number) => (length > 0 ? clamp01(at / length) : 0);
