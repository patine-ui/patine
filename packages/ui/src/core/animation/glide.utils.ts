import type { Slot } from './animation.types';

const NOWHERE: Slot = { start: 0, length: 0 };

const middle = (slot: Slot) => {
  'worklet';
  return slot.start + slot.length / 2;
};

/** The item whose middle is nearest to `centre`; -1 with none. */
export const nearestSlot = (slots: readonly Slot[], centre: number): number => {
  'worklet';
  let best = -1;
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i] as Slot;
    if (best < 0 || Math.abs(middle(slot) - centre) < Math.abs(middle(slots[best] as Slot) - centre)) best = i;
  }
  return best;
};

/** Where a dragged marker's edges are with its middle at `centre`: as long as the items it's between, and never past the first or last. `slots` run in order. */
export const spanAt = (slots: readonly Slot[], centre: number): Slot => {
  'worklet';
  const first = slots[0];
  const last = slots[slots.length - 1];
  if (!first || !last) return NOWHERE;
  const at = Math.min(middle(last), Math.max(middle(first), centre));
  let length = last.length;
  for (let i = 0; i < slots.length - 1; i++) {
    const from = slots[i] as Slot;
    const to = slots[i + 1] as Slot;
    if (at > middle(to)) continue;
    const share = (at - middle(from)) / Math.max(1, middle(to) - middle(from));
    length = from.length + (to.length - from.length) * share;
    break;
  }
  return {
    start: at - length / 2,
    length,
  };
};
