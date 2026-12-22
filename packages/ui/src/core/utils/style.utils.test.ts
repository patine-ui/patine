import { extentOf, fillOf, fontSizeOf, fromLeft, heightOf, inkOf, opacityOf, strokeOf } from './style.utils';

describe('style.utils', () => {
  it('turns runtime values into styles', () => {
    expect(fillOf('#123')).toEqual({ backgroundColor: '#123' });
    expect(strokeOf('#123')).toEqual({ borderColor: '#123' });
    expect(inkOf('#123')).toEqual({ color: '#123' });
    expect(opacityOf(0.5)).toEqual({ opacity: 0.5 });
    expect(heightOf(40)).toEqual({ height: 40 });
    expect(extentOf('width', 300)).toEqual({ width: 300 });
    expect(fontSizeOf(20)).toEqual({ fontSize: 20, lineHeight: 24 });
  });

  it('counts a place from the left edge in both directions, never through the `left` a right-to-left device swaps', () => {
    expect(fromLeft({ left: 12, top: 3 }, false)).toEqual({ left: 12, top: 3 });
    expect(fromLeft({ left: 12, top: 3 }, true)).toEqual({ end: 12, top: 3 });
  });
});
