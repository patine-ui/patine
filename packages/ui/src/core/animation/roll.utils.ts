/** A wheel that waits for the carry stays put for this share of each step, then turns in what is left of it. */
const CARRY_FROM = 0.8;

const COUNT = 10;

/** The line of a column of digits that stands for `at`, which may be any number of turns up or down. */
export const lineAt = (at: number) => {
  'worklet';
  return ((at % COUNT) + COUNT) % COUNT;
};

/**
 * Where a wheel is seen when its spring is `at`, as a mechanical counter's higher wheels are: it turns late on the way up and early on the
 * way down, so the number never reads ahead of the wheel after it. Whole numbers stay where they are.
 */
export const carried = (at: number) => {
  'worklet';
  const base = Math.floor(at);
  return base + Math.max(0, at - base - CARRY_FROM) / (1 - CARRY_FROM);
};

/**
 * The next stop of a wheel heading for `goal` that now has to show `digit`: forward through 0 when the number goes up, back through it
 * when it goes down. Never more than a turn from `at`, where the wheel is, however fast the targets come.
 */
export const rollTo = (goal: number, digit: number, up: boolean, at: number) => {
  let next = up ? goal + lineAt(digit - goal) : goal - lineAt(goal - digit);
  while (next - at > COUNT) next -= COUNT;
  while (at - next > COUNT) next += COUNT;
  return next;
};
