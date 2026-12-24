import { fade, readableInk, readableShade } from './color.utils';

const TINT = 'rgba(11,11,12,0.07)';

describe('readableShade', () => {
  it('keeps a color that reads, exactly as it was given', () => {
    expect(readableShade('navy', '#000', ['#fff'], TINT)).toBe('navy');
  });

  it('darkens a light one only as far as it has to, and lightens a dark one toward a light ink', () => {
    expect(readableShade('#C4F82A', '#0B0B0C', ['#FFFFFF'], TINT)).toMatch(/^#[0-9A-F]{6}$/);
    expect(readableShade('#C4F82A', '#0B0B0C', ['#FFFFFF'], TINT)).not.toBe('#0B0B0C');
    expect(readableShade('#1A1A40', '#F6F6F3', ['#09090A'], TINT)).not.toBe('#1A1A40');
  });

  it('leaves alone what only the platform can read', () => {
    expect(readableShade('var(--brand)', '#000', ['#fff'], TINT)).toBe('var(--brand)');
    expect(readableShade('#C4F82A', '#000', ['var(--page)'], TINT)).toBe('#C4F82A');
  });
});

describe('fade', () => {
  it.each([
    ['#1A7F37', '#1A7F371F'],
    ['#1a7', '#11AA771F'],
    ['#1A7F3780', '#1A7F370F'],
    ['rgb(26, 127, 55)', '#1A7F371F'],
    ['rgba(26, 127, 55, 0.5)', '#1A7F370F'],
    ['hsl(0, 100%, 50%)', '#FF00001F'],
    ['green', '#0080001F'],
  ])('thins %s', (color, faded) => {
    expect(fade(color, 0.12)).toBe(faded);
  });

  it('never makes a broken color of what it can’t read', () => {
    expect(fade('var(--ok)', 0.12)).toBe('transparent');
  });
});

describe('readableInk', () => {
  it('keeps an ink that reads on the fill, and otherwise takes the best of the others', () => {
    expect(readableInk('#0B0B0C', '#C4F82A', ['#0B0B0C', '#FFFFFF'])).toBe('#C4F82A');
    expect(readableInk('#C4F82A', '#C4F82A', ['#0B0B0C', '#FFFFFF'])).toBe('#0B0B0C');
    expect(readableInk('var(--brand)', '#C4F82A', ['#0B0B0C'])).toBe('#C4F82A');
  });
});
