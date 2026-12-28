import { clampView, cropRect, stretchView, zoomAt } from './crop.utils';

const wide = { width: 2000, height: 1000 };
const square = { width: 300, height: 300 };

describe('crop', () => {
  it('takes the middle square of a picture left as it opened', () => {
    expect(cropRect(wide, square, { zoom: 1, x: 0, y: 0 })).toEqual({ x: 500, y: 0, width: 1000, height: 1000 });
  });

  it('never lets the window show past the picture', () => {
    const held = clampView(wide, square, { zoom: 0.5, x: 900, y: 40 });
    expect(held).toEqual({ zoom: 1, x: 150, y: 0 });
    expect(cropRect(wide, square, held)).toEqual({ x: 0, y: 0, width: 1000, height: 1000 });
  });

  it('takes a smaller square when zoomed, moved as the finger moved', () => {
    expect(cropRect(wide, square, { zoom: 2, x: 0, y: 150 })).toEqual({ x: 750, y: 0, width: 500, height: 500 });
  });

  it('takes a box of the window’s own shape', () => {
    expect(cropRect(wide, { width: 300, height: 150 }, { zoom: 1, x: 0, y: 0 })).toEqual({ x: 0, y: 0, width: 2000, height: 1000 });
    expect(cropRect(wide, { width: 150, height: 300 }, { zoom: 1, x: 0, y: 0 })).toEqual({ x: 750, y: 0, width: 500, height: 1000 });
  });

  it('follows a pull past the end by a part of it', () => {
    expect(stretchView(wide, square, { zoom: 1, x: 250, y: 0 }).x).toBe(180);
  });

  it('zooms about the finger', () => {
    expect(zoomAt({ zoom: 1, x: 0, y: 0 }, 2, 100, -50)).toEqual({ zoom: 2, x: -100, y: 50 });
  });
});
