/** Whether a cover this far up has caught: let go, it stays up, and what is under it can be touched. */
export const isLatched = (at: number, latchAt: number) => {
  'worklet';
  return at > latchAt;
};
