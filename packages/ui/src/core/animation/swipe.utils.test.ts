import { drawSwipe, isArmed, isGoingBack, restOf, SWIPE, sheetOf } from './swipe.utils';

it('goes with the hand where something waits, and barely where nothing does', () => {
  expect(drawSwipe(-200, 0, 2)).toBe(-200);
  expect(drawSwipe(20, 0, 2)).toBeCloseTo(2.4);
  expect(drawSwipe(500, 0, 2)).toBe(SWIPE.give);
});

it('arms past 60% of the row, only where a long swipe runs something', () => {
  expect(isArmed(-241, 400, true, 0, 1)).toBe(true);
  expect(isArmed(-239, 400, true, 0, 1)).toBe(false);
  expect(isArmed(-241, 400, false, 0, 1)).toBe(false);
  expect(isArmed(241, 400, true, 0, 1)).toBe(false);
});

it('opens past half of its actions or on a flick, and closes otherwise', () => {
  expect(restOf(-90, 0, 76, 152)).toBe(-1);
  expect(restOf(-30, -0.8, 76, 152)).toBe(-1);
  expect(restOf(-90, 0.8, 76, 152)).toBe(0);
  expect(restOf(-30, 0, 76, 152)).toBe(0);
  expect(restOf(50, 0, 76, 152)).toBe(1);
  expect(restOf(50, 0, 0, 152)).toBe(0);
});

describe('sheetOf', () => {
  it('shares the pull equally, each sheet ending short of the next by the gap', () => {
    const outer = sheetOf(0, 2, 152, 0, 300, -1);
    const inner = sheetOf(1, 2, 152, 0, 300, -1);
    expect(outer.x).toBe(300 - 76 + SWIPE.gap);
    expect(inner.x).toBe(300 - 152 + SWIPE.gap);
    expect(outer.scale).toBe(1);
  });
  it('mirrors on the other side', () => {
    const right = sheetOf(0, 1, 76, 0, 300, -1);
    const left = sheetOf(0, 1, 76, 0, 300, 1);
    expect(left.x).toBe(-right.x);
    // The label's middle, on screen, as far from its edge on either side.
    expect(left.x + left.label).toBeCloseTo(300 - (right.x + right.label));
  });
  it('gives it all to the outermost once armed, and hides the other label', () => {
    const outer = sheetOf(0, 2, 260, 1, 300, -1);
    expect(outer.x).toBe(300 - 260 + SWIPE.gap);
    expect(outer.scale).toBeCloseTo(1.12);
    expect(outer.x + outer.label).toBeCloseTo(300 - 260 + SWIPE.armed);
    expect(sheetOf(1, 2, 260, 1, 300, -1).ink).toBe(0);
  });
});

it('leaves a finger at the start edge of the screen to the navigator', () => {
  expect(isGoingBack(3, 420, false)).toBe(true);
  expect(isGoingBack(24, 420, false)).toBe(false);
  expect(isGoingBack(417, 420, false)).toBe(false);
  expect(isGoingBack(417, 420, true)).toBe(true);
  expect(isGoingBack(3, 420, true)).toBe(false);
});
