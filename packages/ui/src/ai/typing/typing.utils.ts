/** What screen readers say: "Maya is typing", or "Typing" without a name. */
export const typingLabel = (name?: string) => (name?.trim() ? `${name.trim()} is typing` : 'Typing');

/**
 * When a dot is lit, over a 0 → 1 loop: the dots go one after another, and all are dim at both ends, so the loop restarts
 * without a jump.
 */
export const dotTurn = (index: number, count: number) => ({
  peak: (index + 1) / (count + 1),
  reach: 1 / (count + 1),
});
