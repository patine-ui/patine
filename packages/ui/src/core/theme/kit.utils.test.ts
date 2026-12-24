import { readColor } from '@/core/utils/color.utils';
import { SIGNATURE_ACCENTS, SIGNATURE_INK } from './kit.constants';
import type { KitAccent } from './kit.types';
import { contrastOf, resolveAccent, resolveInk, standOut, toTones } from './kit.utils';
import { darkTheme, lightTheme } from './theme.constants';
import type { Theme } from './theme.types';
import { mergeTheme } from './theme.utils';

const themed = (colors: Partial<Theme['colors']>, base = lightTheme) => mergeTheme(base, { colors });

describe('an accent', () => {
  it.each(Object.keys(SIGNATURE_ACCENTS) as KitAccent[])('keeps %s as the kit has it', (name) => {
    expect(resolveAccent(name, lightTheme.colors)).toMatchObject(SIGNATURE_ACCENTS[name]);
  });

  it('takes any colour, always handed on as #RRGGBB', () => {
    for (const color of ['#0F766E', '#0f766e', 'rgb(15,118,110)', 'rgba(15, 118, 110, 0.5)', '#0F766E80']) {
      expect(resolveAccent(color, lightTheme.colors)).toEqual({
        color: '#0F766E',
        on: '#FFFFFF',
        glow: 'rgba(15,118,110,0.45)',
        soft: 'rgba(15,118,110,0.16)',
      });
    }
    expect(toTones('#fa0')?.color).toBe('#FFAA00');
  });

  it('writes on every colour at 4.5:1 or more', () => {
    for (let r = 0; r <= 255; r += 17)
      for (let g = 0; g <= 255; g += 17)
        for (let b = 0; b <= 255; b += 51) {
          const tones = toTones(`rgb(${r},${g},${b})`);
          expect(contrastOf(tones?.on ?? '', tones?.color ?? '')).toBeGreaterThanOrEqual(4.5);
        }
  });

  it('follows the primary when left out or unreadable, in the ink the theme pairs with it', () => {
    for (const accent of [undefined, 'var(--brand)']) {
      expect(resolveAccent(accent, darkTheme.colors)).toMatchObject(SIGNATURE_ACCENTS.lime);
      expect(resolveAccent(accent, lightTheme.colors)).toMatchObject({ color: '#0B0B0C', on: '#C4F82A' });
    }
  });

  it('drops a paired ink that does not read', () => {
    expect(resolveAccent(undefined, themed({ primary: '#FFD400', onPrimary: '#FFFFFF' }).colors).on).toBe('#0B0B0C');
  });
});

describe('an accent on a ground of the piece’s own', () => {
  it('stays as it is where it shows, and swaps with its ink where it would sink in', () => {
    const lime = resolveAccent('lime', lightTheme.colors);
    expect(standOut(lime, SIGNATURE_INK.light.ink)).toBe(lime);
    expect(standOut(lime, SIGNATURE_INK.dark.ink)).toBe(lime);
    expect(standOut(resolveAccent(undefined, lightTheme.colors), SIGNATURE_INK.light.ink)).toMatchObject({
      color: '#C4F82A',
      on: '#0B0B0C',
    });
  });
});

describe('the neutrals', () => {
  it('are the kit’s own in the default theme', () => {
    expect(resolveInk(lightTheme)).toEqual(SIGNATURE_INK.light);
    expect(resolveInk(darkTheme)).toEqual(SIGNATURE_INK.dark);
  });

  it('follow what the app changed and nothing else', () => {
    const ink = resolveInk(themed({ background: '#FFF8EC', surface: '#F3E9D6', text: '#2B1D0E', border: 'rgba(43,29,14,0.2)' }));
    expect(ink).toEqual({
      ...SIGNATURE_INK.light,
      stage: '#F3E9D6',
      surface: '#FFF8EC',
      raised: '#FFF8EC',
      ink: '#2B1D0E',
      line: 'rgba(43,29,14,0.2)',
    });
  });

  it('lays a see-through text colour over the surface', () => {
    expect(resolveInk(themed({ textSecondary: 'rgba(0,0,0,0.5)' })).muted).toBe('#7F7F7F');
  });

  it.each([
    ['light', lightTheme, '#FAF7F0'],
    ['dark', darkTheme, '#101828'],
  ] as const)('keep three levels in a flat %s theme', (scheme, base, flat) => {
    const { stage, surface, raised } = resolveInk(themed({ background: flat, surface: flat }, base));
    expect(surface).toBe(flat);
    expect(contrastOf(stage, surface)).toBeGreaterThan(1.03);
    if (scheme === 'dark') expect(contrastOf(raised, surface)).toBeGreaterThan(1.03);
  });

  it('keep the kit’s value for a colour that cannot be read', () => {
    expect(resolveInk(themed({ text: 'var(--ink)' })).ink).toBe(SIGNATURE_INK.light.ink);
    expect(readColor('var(--ink)')).toBeNull();
  });
});
