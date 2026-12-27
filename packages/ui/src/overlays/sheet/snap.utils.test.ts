import { dragsSheet, fromPosition, getSnapTarget, resolveSnapPoints, stepSnap, toPosition } from './snap.utils';

const STOPS = [200, 500, 900];

describe('resolveSnapPoints', () => {
  const room = { area: 1000, room: 950, content: 340 };

  it('reads fractions of the window, points, and the height of the content', () => {
    expect(resolveSnapPoints([0.25, 480, 'content', 1], room)).toEqual([250, 480, 340, 950]);
  });

  it('keeps every stop inside the room left above the keyboard', () => {
    expect(resolveSnapPoints([0.25, 0.9, 'content'], { ...room, room: 300 })).toEqual([250, 300, 300]);
  });
});

describe('toPosition', () => {
  const limits = { lowest: 200, highest: 900, canClose: true };

  it('follows the finger between the stops, and down to closed', () => {
    expect(toPosition(640, limits)).toBe(640);
    expect(toPosition(120, limits)).toBe(120);
  });

  it('resists past the top, and past the lowest stop when it cannot close, without ever hitting a wall', () => {
    const past = toPosition(1000, limits);
    expect(past).toBeGreaterThan(900);
    expect(past).toBeLessThan(960);
    expect(toPosition(1100, limits)).toBeGreaterThan(past);
    const under = toPosition(100, { ...limits, canClose: false });
    expect(under).toBeLessThan(200);
    expect(under).toBeGreaterThan(140);
  });

  it('is undone by fromPosition, so a sheet caught past an end stays put', () => {
    for (const raw of [40, 200, 640, 900, 1000, 1300]) expect(fromPosition(toPosition(raw, limits), limits)).toBeCloseTo(raw);
    const pinned = { ...limits, canClose: false };
    expect(fromPosition(toPosition(90, pinned), pinned)).toBeCloseTo(90);
  });
});

describe('getSnapTarget', () => {
  it('stays on its stop when the keyboard caps several to one height', () => {
    expect(getSnapTarget(390, 0, [240, 400, 400], true, 2)).toBe(2);
    expect(getSnapTarget(390, 0, [240, 400, 400], true, 1)).toBe(1);
  });

  it('goes to the nearest stop when let go at rest', () => {
    expect(getSnapTarget(430, 0, STOPS, true)).toBe(1);
    expect(getSnapTarget(720, 0, STOPS, true)).toBe(2);
  });

  it('goes where a flick is heading, in the order the stops were given', () => {
    expect(getSnapTarget(430, -1.5, STOPS, true)).toBe(2);
    expect(getSnapTarget(430, 1, STOPS, true)).toBe(0);
    expect(getSnapTarget(430, -1.5, [900, 200, 500], true)).toBe(0);
  });

  it('closes when it heads nearer the bottom than the lowest stop, and only if it can', () => {
    expect(getSnapTarget(90, 0, STOPS, true)).toBeNull();
    expect(getSnapTarget(190, 1, STOPS, true)).toBeNull();
    expect(getSnapTarget(90, 2, STOPS, false)).toBe(0);
  });
});

describe('stepSnap', () => {
  it('steps by height whatever the order, and stays at the ends', () => {
    expect(stepSnap([900, 200, 500], 1, 1)).toBe(2);
    expect(stepSnap([900, 200, 500], 2, 1)).toBe(0);
    expect(stepSnap([900, 200, 500], 0, 1)).toBe(0);
    expect(stepSnap([900, 200, 500], 1, -1)).toBe(1);
  });
});

describe('dragsSheet', () => {
  it('gives an upward drag to the sheet until it is at the top, then to the content', () => {
    expect(dragsSheet(-10, false, true)).toBe(true);
    expect(dragsSheet(-10, true, true)).toBe(false);
  });

  it('gives a downward drag to the content until it is back at its start, then to the sheet', () => {
    expect(dragsSheet(10, true, false)).toBe(false);
    expect(dragsSheet(10, true, true)).toBe(true);
  });
});
