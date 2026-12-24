/** Degrees between two of `count` items: `step`, or less where so many would pass `spread`. */
export const fanStep = (count: number, spread: number, step: number) => {
  'worklet';
  return count > 1 ? Math.min(step, spread / (count - 1)) : 0;
};
