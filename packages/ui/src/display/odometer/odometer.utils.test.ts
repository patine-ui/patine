import { lightTheme } from '@/core/theme/theme.constants';
import { getOdometerText, lineOf, toPlaces, toWheels } from './odometer.utils';

describe('toPlaces', () => {
  it('tells digits from the rest', () => {
    expect(toPlaces('$1.5').map(({ char, digit }) => [char, digit])).toEqual([
      ['$', null],
      ['1', 1],
      ['.', null],
      ['5', 5],
    ]);
  });

  it('counts places from the end, so the same place keeps its key when the number grows', () => {
    const ones = (text: string) => toPlaces(text).pop()?.key;
    expect(ones('9')).toBe(ones('10'));
    expect(ones('99')).toBe(ones('1,000'));
  });

  it('gives each place a key of its own', () => {
    const keys = toPlaces('$1,111,111.00').map((place) => place.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('puts a right-to-left amount in the order it is seen, without its marks', () => {
    expect(
      toPlaces('\u200F1,234\u00A0\u200F€')
        .map((place) => place.char)
        .join('')
    ).toBe('€\u00A01,234');
  });
});

describe('getOdometerText', () => {
  const { typography } = lightTheme;

  it('draws a step of the scale as it is', () => {
    const { size, line } = getOdometerText(typography, 'md');
    expect(size).toBe('md');
    expect(line).toMatchObject({ fontSize: typography.sizes.md, lineHeight: 20 });
  });

  it('draws a size in points past the scale, as tight as its largest step', () => {
    const { line } = getOdometerText({ ...typography, tracking: { hero: -1.8 } }, 120);
    expect(line).toMatchObject({ fontSize: 120, lineHeight: 150 });
    expect(line.letterSpacing).toBeCloseTo(-3.6);
  });
});

describe('getOdometerText for a larger text size', () => {
  it('grows the letters and their line together', () => {
    const { line } = getOdometerText({ ...lightTheme.typography, tracking: { hero: -1.8 } }, 46, 1.6);
    expect(line.fontSize).toBeCloseTo(73.6);
    expect(line.lineHeight).toBe(lineOf(73.6));
  });
});

describe('lineOf', () => {
  it('is whole points', () => {
    expect(lineOf(13)).toBe(16);
  });
});

describe('toWheels', () => {
  const wheels = (from: string, to: string) =>
    toWheels(toPlaces(from), toPlaces(to)).map(({ char, fresh, leaving }) => (fresh ? `+${char}` : leaving ? `-${char}` : char));

  it('brings in the places the number gains, separators too, and moves the sign in front', () => {
    expect(wheels('99', '100')).toEqual(['+1', '0', '0']);
    expect(wheels('$999', '$1,000')).toEqual(['$', '+1', '+,', '0', '0', '0']);
  });

  it('keeps the places the number loses until they are out', () => {
    expect(wheels('100', '99')).toEqual(['-1', '9', '9']);
    expect(wheels('$1,000', '$999')).toEqual(['$', '-1', '-,', '9', '9', '9']);
  });

  it('keeps a place on its way out through the changes that follow, and takes it back', () => {
    const marks = (...texts: string[]) =>
      texts
        .reduce<ReturnType<typeof toWheels>>((drawn, text) => toWheels(drawn, toPlaces(text)), [])
        .map(({ char, fresh, leaving }) => (fresh ? `+${char}` : leaving ? `-${char}` : char));
    expect(marks('100', '99', '98')).toEqual(['-1', '9', '8']);
    expect(marks('100', '99', '100')).toEqual(['+1', '0', '0']);
    expect(marks('$1,000', '$999', '$998')).toEqual(['$', '-1', '-,', '9', '9', '8']);
  });

  it('has nothing coming in at first, and turns only the lowest digit freely', () => {
    expect(toWheels([], toPlaces('1.5')).map(({ fresh, carry }) => [fresh, carry])).toEqual([
      [false, true],
      [false, true],
      [false, false],
    ]);
  });
});
