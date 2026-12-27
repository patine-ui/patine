import { I18nManager } from 'react-native';

import { darkTheme, lightTheme } from './theme.constants';
import {
  createStyles,
  createTheme,
  fontFace,
  getSystemDirection,
  mergeTheme,
  stepShadow,
  textStyle,
  trackingOf,
  withReadablePrimary,
} from './theme.utils';

describe('stepShadow', () => {
  it('steps along the elevation scale and stops at its ends', () => {
    expect(stepShadow('xs', 2)).toBe('md');
    expect(stepShadow('md', -1)).toBe('sm');
    expect(stepShadow('lg', 3)).toBe('xl');
    expect(stepShadow('xs', -4)).toBe('none');
  });
});

describe('mergeTheme', () => {
  it('keeps the base value for a key set to undefined', () => {
    expect(mergeTheme(lightTheme, { shadows: undefined }).shadows).toBe(lightTheme.shadows);
  });
});

describe('createStyles', () => {
  it('builds a sheet once per theme and again for another theme', () => {
    const factory = jest.fn((t: typeof lightTheme) => ({ row: { gap: t.spacing.sm } }));
    const themed = createStyles(factory);
    const first = themed(lightTheme);
    expect(themed(lightTheme)).toBe(first);
    expect(first.row.gap).toBe(lightTheme.spacing.sm);
    expect(themed(darkTheme)).not.toBe(first);
    expect(factory).toHaveBeenCalledTimes(2);
  });
});

describe('getSystemDirection', () => {
  afterEach(() => jest.restoreAllMocks());

  it('reads I18nManager on iOS and Android', () => {
    expect(getSystemDirection()).toBe('ltr');
    jest.replaceProperty(I18nManager, 'isRTL', true);
    expect(getSystemDirection()).toBe('rtl');
  });
});

describe('fontFace and textStyle', () => {
  const themed = createTheme({
    typography: {
      fonts: {
        body: { regular: 'Manrope_400Regular', semibold: 'Manrope_600SemiBold' },
        heading: { regular: 'Newsreader_500Medium' },
      },
      lineHeights: { md: 24 },
      tracking: { md: 0 },
    },
  });

  it('keeps the system font and its weight with no fonts set', () => {
    expect(fontFace(lightTheme, 'semibold')).toEqual({ fontWeight: '600' });
    expect(textStyle(lightTheme, 'md')).not.toHaveProperty('lineHeight');
  });

  it("draws a weight's own family without fontWeight, so Android doesn't fake bold over it", () => {
    expect(fontFace(themed, 'semibold')).toMatchObject({ fontFamily: 'Manrope_600SemiBold' });
    expect(fontFace(themed, 'semibold')).not.toHaveProperty('fontWeight');
  });

  it("falls back to the role's regular family at the weight, then to body", () => {
    expect(fontFace(themed, 'medium')).toMatchObject({ fontFamily: 'Manrope_400Regular', fontWeight: '500' });
    expect(fontFace(themed, 'semibold', 'heading')).toMatchObject({ fontFamily: 'Newsreader_500Medium', fontWeight: '600' });
    expect(fontFace(themed, 'regular', 'mono')).toMatchObject({ fontFamily: 'Menlo', fontWeight: '400' });
  });

  it("sets the step's line height and tracking, and tabular figures for numbers", () => {
    expect(textStyle(themed, 'md')).toMatchObject({ fontSize: 16, lineHeight: 24, letterSpacing: 0 });
    expect(textStyle(themed, 'hero', 'semibold', 'numeric')).toMatchObject({
      fontSize: lightTheme.typography.sizes.hero,
      fontVariant: ['tabular-nums'],
    });
  });
});

it('leaves text under a face’s smallest step to the body’s', () => {
  const theme = createTheme({ typography: { fonts: { heading: { regular: 'Narrow', from: '2xl' } } } });
  expect(textStyle(theme, 'lg', 'semibold', 'heading')).not.toHaveProperty('fontFamily');
  expect(textStyle(theme, '2xl', 'semibold', 'heading')).toMatchObject({ fontFamily: 'Narrow' });
});

describe('trackingOf', () => {
  const { typography } = lightTheme;
  const own = { ...typography, fonts: { body: { regular: 'Inter_400Regular' } } };

  it('leaves the system font to iOS, and tightens it a little elsewhere', () => {
    expect(trackingOf(typography, '3xl', 'heading', 'ios')).toBeUndefined();
    expect(trackingOf(typography, '3xl', 'heading', 'android')).toBeLessThan(0);
    expect(textStyle(lightTheme, '3xl')).not.toHaveProperty('letterSpacing');
  });

  it("gives a font of the app's own the same numbers everywhere", () => {
    expect(trackingOf(own, '3xl', 'heading', 'ios')).toBe(trackingOf(own, '3xl', 'heading', 'web'));
    expect(trackingOf(own, '3xl', 'heading', 'ios')).toBeLessThan(0);
  });

  it("is always the app's own `tracking` where it sets one", () => {
    for (const os of ['ios', 'web']) {
      expect(trackingOf({ ...typography, tracking: { md: -0.2, lg: 0 } }, 'md', 'body', os)).toBe(-0.2);
      expect(trackingOf({ ...own, tracking: { lg: 0 } }, 'lg', 'body', os)).toBe(0);
    }
  });
});

describe('fill', () => {
  it("follows an app's own surface, unless the app sets it too", () => {
    expect(createTheme({ colors: { surface: '#111' } }).colors.fill).toBe('#111');
    expect(createTheme({ colors: { surface: '#111', fill: '#222' } }).colors.fill).toBe('#222');
    expect(createTheme({ colors: { primary: '#111' } }).colors.fill).toBe(lightTheme.colors.fill);
  });
});

describe('a primary of the app', () => {
  const lime = '#C4F82A';

  it('brings an ink and a text shade that read, unless the app sets them', () => {
    const { colors } = createTheme({ colors: { primary: lime } });
    expect(colors.primary).toBe(lime);
    expect(colors.onPrimary).toBe(lightTheme.colors.text);
    expect(colors.primaryText).not.toBe(lime);
    const own = { primary: lime, onPrimary: '#222222', primaryText: '#333333' };
    expect(createTheme({ colors: own }).colors).toMatchObject(own);
  });

  it('brings its own soft tint, in a theme and in a scope inside one, unless the app sets it', () => {
    const blue = { colors: { primary: '#3B82F6' } };
    expect(createTheme(blue).colors.primaryMuted).toBe('#3B82F61A');
    expect(createTheme(blue, darkTheme).colors.primaryMuted).toBe('#3B82F629');
    expect(createTheme({ colors: { primary: lime } }).colors.primaryMuted).toBe(`${lime}52`);
    const all = { primary: '#3B82F6', onPrimary: '#FFFFFF' };
    expect(withReadablePrimary(mergeTheme(darkTheme, { colors: all }), { colors: all }).colors.primaryMuted).toBe('#3B82F629');
    expect(createTheme({ colors: { ...all, primaryMuted: 'transparent' } }).colors.primaryMuted).toBe('transparent');
  });

  it('is its own text shade where it reads, and leaves a theme that sets none as it was', () => {
    expect(createTheme({ colors: { primary: lime } }, darkTheme).colors.primaryText).toBe(lime);
    expect(createTheme({ radius: { md: 4 } }).colors).toBe(lightTheme.colors);
  });
});
