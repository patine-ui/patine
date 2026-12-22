import { KEY } from './a11y.constants';
import { nextCellIndex } from './grid.utils';

const box = (column: number, row: number) => ({
  left: column * 10,
  right: column * 10 + 10,
  top: row * 10,
  bottom: row * 10 + 10,
});
// 0 1 2
// 3 4
const GRID = [box(0, 0), box(1, 0), box(2, 0), box(0, 1), box(1, 1)];
const COLUMN = [box(0, 0), box(0, 1), box(0, 2)];

describe('nextCellIndex', () => {
  it('goes to the ends of the row with Home and End', () => {
    expect(nextCellIndex(KEY.end, 0, GRID, false)).toBe(2);
    expect(nextCellIndex(KEY.home, 4, GRID, false)).toBe(3);
    expect(nextCellIndex(KEY.end, 3, GRID, false)).toBe(4);
  });

  it('moves to the nearest cell, and on to the next row', () => {
    expect(nextCellIndex(KEY.down, 1, GRID, false)).toBe(4);
    expect(nextCellIndex(KEY.right, 2, GRID, false)).toBe(3);
    expect(nextCellIndex(KEY.up, 0, GRID, false)).toBe(-1);
  });

  it('goes to the ends of a single column, and leaves it sideways', () => {
    expect(nextCellIndex(KEY.end, 0, COLUMN, false)).toBe(2);
    expect(nextCellIndex(KEY.down, 0, COLUMN, false)).toBe(1);
    expect(nextCellIndex(KEY.right, 0, COLUMN, false)).toBe(-1);
  });
});
