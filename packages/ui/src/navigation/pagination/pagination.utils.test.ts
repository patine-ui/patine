import { clampPage, getPageItems, getPagePlace, getPageWidth } from './pagination.utils';

describe('getPageItems', () => {
  it('shows every page when they fit', () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(getPageItems(1, 1)).toEqual([1]);
  });

  it('puts an ellipsis in each gap and keeps the count steady', () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10]);
    expect(getPageItems(5, 10)).toEqual([1, 'start-ellipsis', 4, 5, 6, 'end-ellipsis', 10]);
    expect(getPageItems(10, 10)).toEqual([1, 'start-ellipsis', 6, 7, 8, 9, 10]);
  });

  it('widens with more siblings and boundaries', () => {
    expect(getPageItems(10, 20, 2, 2)).toEqual([1, 2, 'start-ellipsis', 8, 9, 10, 11, 12, 'end-ellipsis', 19, 20]);
  });
});

describe('clampPage', () => {
  it('keeps the page in range', () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(3, 0)).toBe(1);
  });
});

describe('the marker’s place', () => {
  const grid = { room: 332, width: 44, height: 44, gap: 4, rtl: false };

  it('follows the pages along the row, and down when they wrap', () => {
    expect(getPagePlace(3, grid)).toEqual({ left: 144, top: 0 });
    expect(getPagePlace(6, grid)).toEqual({ left: 288, top: 0 });
    expect(getPagePlace(4, { ...grid, room: 140 })).toEqual({ left: 48, top: 48 });
  });

  it('counts from the right in a right-to-left layout', () => {
    expect(getPagePlace(0, { ...grid, rtl: true })).toEqual({ left: 288, top: 0 });
  });

  it('is wider for longer numbers and larger text', () => {
    expect(getPageWidth(12, 1)).toBe(44);
    expect(getPageWidth(12000, 1)).toBe(58);
    expect(getPageWidth(999, 3)).toBe(56);
  });
});
