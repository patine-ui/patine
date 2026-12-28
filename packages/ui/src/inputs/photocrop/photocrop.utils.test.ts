import { fileSizeOf, isSmall, turnAfter, windowFor } from './photocrop.utils';

const margin = { x: 10, y: 20 };

describe('photo crop', () => {
  it('fits each shape inside the stage', () => {
    expect(windowFor({ width: 400, height: 380 }, 1, margin)).toEqual({ width: 340, height: 340 });
    expect(windowFor({ width: 400, height: 380 }, 3, margin)).toEqual({ width: 380, height: 380 / 3 });
  });

  it('turns a degree at a time, and holds on to zero', () => {
    expect(turnAfter(0, -10)).toBe(0);
    expect(turnAfter(0, -(14 + 55))).toBe(5);
    expect(turnAfter(5, 55)).toBe(0);
    expect(turnAfter(5, 70)).toBe(0);
    expect(turnAfter(0, 900)).toBe(-15);
  });

  it('knows a cut too small for its place', () => {
    const rect = { x: 0, y: 0, width: 467, height: 156 };
    expect(isSmall(rect, { width: 1200, height: 400 })).toBe(true);
    expect(isSmall(rect, undefined)).toBe(false);
  });

  it('keeps a file’s shape when it holds its size', () => {
    expect(fileSizeOf({ x: 0, y: 0, width: 3000, height: 1000 }, 1500)).toEqual({ width: 1500, height: 500 });
    expect(fileSizeOf({ x: 0, y: 0, width: 300, height: 100 }, 1500)).toEqual({ width: 300, height: 100 });
  });
});
