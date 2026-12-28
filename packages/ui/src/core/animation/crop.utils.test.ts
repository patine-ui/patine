import { clampView, cropRect, stretchView, zoomAt } from './crop.utils';

const wide = { width: 2000, height: 1000 };

describe('crop', () => {
  it('takes the middle square of a picture left as it opened', () => {
    expect(cropRect(wide, 300, { zoom: 1, x: 0, y: 0 })).toEqual({ x: 500, y: 0, width: 1000, height: 1000 });
  });

  it('never lets the window show past the picture', () => {
    const held = clampView(wide, 300, { zoom: 0.5, x: 900, y: 40 });
    expect(held).toEqual({ zoom: 1, x: 150, y: 0 });
    expect(cropRect(wide, 300, held)).toEqual({ x: 0, y: 0, width: 1000, height: 1000 });
  });

  it('takes a smaller square when zoomed, moved as the finger moved', () => {
    expect(cropRect(wide, 300, { zoom: 2, x: 0, y: 150 })).toEqual({ x: 750, y: 0, width: 500, height: 500 });
  });

  it('follows a pull past the end by a part of it', () => {
    expect(stretchView(wide, 300, { zoom: 1, x: 250, y: 0 }).x).toBe(180);
  });

  it('zooms about the finger', () => {
    expect(zoomAt({ zoom: 1, x: 0, y: 0 }, 2, 100, -50)).toEqual({ zoom: 2, x: -100, y: 50 });
  });
});
