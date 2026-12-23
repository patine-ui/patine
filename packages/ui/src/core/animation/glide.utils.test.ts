import { nearestSlot, spanAt } from './glide.utils';

const SLOTS = [
  { start: 0, length: 40 },
  { start: 40, length: 80 },
  { start: 120, length: 40 },
];

describe('nearestSlot', () => {
  it('finds the item whose middle is closest', () => {
    expect(nearestSlot(SLOTS, 0)).toBe(0);
    expect(nearestSlot(SLOTS, 52)).toBe(1);
    expect(nearestSlot(SLOTS, 999)).toBe(2);
    expect(nearestSlot([], 10)).toBe(-1);
  });
});

describe('spanAt', () => {
  it('is an item on an item, and between two lengths between two items', () => {
    expect(spanAt(SLOTS, 80)).toEqual({ start: 40, length: 80 });
    expect(spanAt(SLOTS, 50)).toEqual({ start: 20, length: 60 });
  });

  it('stops at the first and the last', () => {
    expect(spanAt(SLOTS, -500)).toEqual({ start: 0, length: 40 });
    expect(spanAt(SLOTS, 500)).toEqual({ start: 120, length: 40 });
    expect(spanAt([], 5)).toEqual({ start: 0, length: 0 });
  });
});
