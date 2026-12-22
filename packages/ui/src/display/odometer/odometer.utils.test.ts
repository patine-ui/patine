import { lineOf, toPlaces } from './odometer.utils';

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
      toPlaces('\u200F1,234\u00A0\u200F₪')
        .map((place) => place.char)
        .join('')
    ).toBe('₪\u00A01,234');
  });
});

describe('lineOf', () => {
  it('is whole points', () => {
    expect(lineOf(13)).toBe(16);
  });
});
