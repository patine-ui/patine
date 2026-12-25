const { createTheme } = require('patine-ui');

const { MOODS, PAIRS, contrast, makeTheme, themeAnswer } = require('./theme');

// Pale, dark, grey, loud and near-black ones: where a naive palette breaks.
const BRANDS = ['#2F5BEA', '#FFD400', '#D7263D', '#0B6E4F', '#808080', '#111111', '#FAFAFA', '#FF7A00', '#7FE0C3', '#8E44AD'];

describe('makeTheme', () => {
  it.each(Object.keys(MOODS))('reads in light and dark, whatever the brand: %s', (mood) => {
    for (const brand of BRANDS) {
      for (const { colors } of Object.values(makeTheme(brand, mood))) {
        const low = PAIRS.filter(([top, under, needs]) => contrast(colors[top], colors[under]) < needs);
        expect({ brand, low }).toEqual({ brand, low: [] });
      }
    }
  });

  it('names only colors the library has', () => {
    const known = Object.keys(createTheme({}).colors);
    for (const { colors } of Object.values(makeTheme('#2F5BEA'))) {
      expect(Object.keys(colors).filter((name) => !known.includes(name))).toEqual([]);
    }
  });

  it('keeps the brand as it is when it can be seen', () => {
    expect(makeTheme('#2f5bea').theme.colors.primary).toBe('#2F5BEA');
  });

  it('says what is wrong with a color or a mood it cannot use', () => {
    expect(() => makeTheme('blue')).toThrow('as a hex');
    expect(() => makeTheme('#2F5BEA', 'angry')).toThrow('calm');
  });
});

describe('themeAnswer', () => {
  it('gives the file, how to use it, and what to look out for', () => {
    const answer = themeAnswer('#FFD400', 'playful');
    expect(answer).toContain('export const darkTheme');
    expect(answer).toContain('<PatineProvider theme={theme} darkTheme={darkTheme}>');
    expect(answer).toContain('too light to stand on a light page');
    expect(themeAnswer('#D7263D')).toContain('red of `danger`');
  });
});
