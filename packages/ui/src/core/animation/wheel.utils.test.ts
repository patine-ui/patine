import type { WheelSwipe } from './animation.types';
import { goOn, isNewSwipe } from './wheel.utils';

const countSwipes = (events: readonly (readonly [time: number, by: number])[]) => {
  let last: WheelSwipe | null = null;
  let swipes = 0;
  for (const [time, by] of events) {
    if (isNewSwipe(last, by, time)) swipes += 1;
    last = goOn(last, by, time);
  }
  return swipes;
};
const glide = [4, 18, 60, 140, 120, 90, 60, 40, 24, 14, 8, 5, 3, 2, 1, 1].map((by, i) => [i * 16, by] as const);

describe('a trackpad swipe', () => {
  it('is one from its first event to the last of its glide', () => {
    expect(countSwipes(glide)).toBe(1);
  });

  it('is another after a pause, or when it picks up again half way through a glide', () => {
    expect(countSwipes([...glide, ...glide.map(([time, by]) => [time + 600, by] as const)])).toBe(2);
    expect(countSwipes([...glide, [256, 6], [272, 30], [288, 90], [304, 70]])).toBe(2);
  });

  it('is not begun again by a hand that is not quite still', () => {
    expect(
      countSwipes([
        [0, 9],
        [16, 3],
        [32, 8],
        [48, 2],
        [64, 9],
      ])
    ).toBe(1);
  });
});
