import { DEFAULT_COLORS } from './color.constants';
import {
  getAlphaTrack,
  getCheckColor,
  getDefaultCopy,
  getEyeDropper,
  getGradientFill,
  getHueTrack,
  hexToHsv,
  hsvToHex,
  normalizeHex,
  normalizeOption,
  resolveColorLabels,
  splitAlpha,
  toSwatchCells,
  withAlpha,
} from './color.utils';

describe('normalizeHex', () => {
  it('takes 3, 4, 6 or 8 digits, with or without #, in any case', () => {
    expect(normalizeHex('#e4572e')).toBe('#E4572E');
    expect(normalizeHex(' f80 ')).toBe('#FF8800');
    expect(normalizeHex('#e4572e80')).toBe('#E4572E80');
    expect(normalizeHex('#f808')).toBe('#FF880088');
    expect(normalizeHex('#12345')).toBeNull();
    expect(normalizeHex('red')).toBeNull();
  });

  it('drops a fully opaque alpha', () => {
    expect(normalizeHex('#E4572EFF')).toBe('#E4572E');
  });
});

describe('opacity', () => {
  it('splits the colour from its opacity and puts them back', () => {
    expect(splitAlpha('#E4572E80')).toEqual({ rgb: '#E4572E', alpha: 128 / 255 });
    expect(splitAlpha('#E4572E')).toEqual({ rgb: '#E4572E', alpha: 1 });
    expect(withAlpha('#E4572E', 0.5)).toBe('#E4572E80');
    expect(withAlpha('#E4572E', 1)).toBe('#E4572E');
  });
});

describe('hex and HSV', () => {
  it('converts both ways', () => {
    expect(hexToHsv('#FF0000')).toEqual({ hue: 0, saturation: 1, brightness: 1 });
    expect(hsvToHex({ hue: 1 / 3, saturation: 1, brightness: 1 })).toBe('#00FF00');
    expect(hsvToHex({ hue: 0.5, saturation: 0, brightness: 0.5 })).toBe('#808080');
  });

  it('round-trips every palette colour exactly', () => {
    for (const option of DEFAULT_COLORS) {
      const { value } = normalizeOption(option);
      expect(hsvToHex(hexToHsv(value))).toBe(value);
    }
  });
});

describe('tracks', () => {
  it('draws hue, opacity and the pad fades', () => {
    const hue = getHueTrack(7);
    expect(hue[0]).toBe('#FF0000');
    expect(hue[6]).toBe('#FF0000');
    expect(getAlphaTrack('#336699', 2)).toEqual(['#33669900', '#336699FF']);
    expect(getGradientFill(['#000000', '#FFFFFF'], false)).toEqual({ backgroundImage: 'linear-gradient(to right, #000000, #FFFFFF)' });
    expect(getGradientFill(['#000000', '#FFFFFF'], true)).toEqual({ backgroundImage: 'linear-gradient(to bottom, #000000, #FFFFFF)' });
  });
});

describe('swatches', () => {
  it('normalizes each colour and names it by its code unless given a name', () => {
    expect(toSwatchCells(['#f00', { value: '#00ff00', label: 'Green' }])).toEqual([
      { key: '#FF0000', value: '#FF0000', label: '#FF0000' },
      { key: '#00FF00', value: '#00FF00', label: 'Green' },
    ]);
  });

  it('checks dark on light colours and light on dark ones', () => {
    expect(getCheckColor('#FFEB3B')).toBe(getCheckColor('#FFFFFF'));
    expect(getCheckColor('#3F51B5')).toBe(getCheckColor('#000000'));
    expect(getCheckColor('#FFFFFF')).not.toBe(getCheckColor('#000000'));
  });
});

describe('platform features', () => {
  it('has no clipboard or eyedropper of its own on native', () => {
    expect(getDefaultCopy()).toBeNull();
    expect(getEyeDropper()).toBeNull();
  });
});

describe('resolveColorLabels', () => {
  it('fills what is not given with the English defaults', () => {
    expect(resolveColorLabels({ hue: 'Farbton' })).toMatchObject({ hue: 'Farbton', saturation: 'Saturation', copy: 'Copy' });
  });
});
