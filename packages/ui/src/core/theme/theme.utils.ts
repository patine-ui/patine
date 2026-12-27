import { I18nManager, type ImageStyle, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { FONT_PADDING, IS_WEB, PLATFORM, SYSTEM, SYSTEM_MONO } from '@/core/core.constants';
import type { DeepPartial } from '@/core/core.types';
import { contrast, fade, readableInk, readableShade, readColor, SEEN } from '@/core/utils/color.utils';
import { clamp } from '@/core/utils/track.utils';
import { darkTheme, lightTheme, PRIMARY_TINT, SHADOW_LEVELS, TABULAR, TRACKING } from './theme.constants';
import type { FontRole, LayoutDirection, ShadowLevel, TextSize, TextWeight, Theme } from './theme.types';

const isPlainObject = (v: unknown): v is Record<string, unknown> => {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
};

export const mergeTheme = <T>(base: T, override?: DeepPartial<T>): T => {
  if (!override || !Object.keys(override).length) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(override)) {
    const o = (override as Record<string, unknown>)[key];
    // `{ shadows: undefined }` keeps the base's, as a partial override should.
    if (o === undefined) continue;
    const b = out[key];
    out[key] = isPlainObject(o) && isPlainObject(b) ? mergeTheme(b, o as DeepPartial<typeof b>) : o;
  }
  return out as T;
};

/** An app's colors that set `surface` and no `fill`, such as a theme from before there was one, draw quiet controls on `surface`. */
export const withFill = <T extends DeepPartial<Theme> | undefined>(overrides: T): T => {
  const surface = overrides?.colors?.surface;
  if (!surface || overrides.colors?.fill) return overrides;
  return {
    ...overrides,
    colors: { ...overrides.colors, fill: surface },
  };
};

/** `primary` faint enough to write on, and still there to see: a lime on white or a navy on black takes more of itself. */
const softTint = (primary: string, { dark, colors }: Theme) => {
  const [color, page] = [readColor(primary), readColor(colors.background)];
  if (color && page && contrast(color, page) < SEEN) return fade(primary, PRIMARY_TINT.faint);
  return fade(primary, dark ? PRIMARY_TINT.dark : PRIMARY_TINT.light);
};

/**
 * A theme whose `overrides` set `primary` alone follows it everywhere: its soft tint, the ink on it and `primary` as text, unless
 * the app sets those too. So a light brand color doesn't end up as light text on white, nor a blue one on our lime tint.
 */
export const withReadablePrimary = (theme: Theme, overrides: DeepPartial<Theme> | undefined): Theme => {
  const own = overrides?.colors;
  if (!own?.primary || (own.onPrimary && own.primaryText && own.primaryMuted)) return theme;
  const { primary, onPrimary, text, background, surface, sheet } = theme.colors;
  const primaryMuted = own.primaryMuted ?? softTint(primary, theme);
  return {
    ...theme,
    colors: {
      ...theme.colors,
      onPrimary: own.onPrimary ?? readableInk(primary, onPrimary, [text, background]),
      primaryText: own.primaryText ?? readableShade(primary, text, [background, surface, sheet], primaryMuted),
      primaryMuted,
    },
  };
};

/** Build a full theme from overrides on top of the light (or dark) base. */
export const createTheme = (overrides: DeepPartial<Theme>, base?: Theme): Theme => {
  return withReadablePrimary(mergeTheme(base ?? (overrides.dark ? darkTheme : lightTheme), withFill(overrides)), overrides);
};

/**
 * The family and weight for a role: the role's face for that weight, else `body`'s, else the system font. `mono` with no face of
 * its own is the system's fixed-width font, since a `body` that isn't fixed-width is no stand-in. A family named for
 * the exact weight (`Inter_600SemiBold`) is drawn without `fontWeight`, so Android doesn't fake bold on top of it.
 */
export const fontFace = (theme: Theme, weight: TextWeight = 'regular', font: FontRole = 'body'): TextStyle => {
  const { fonts, weights } = theme.typography;
  if (font === 'mono' && !fonts?.mono)
    return {
      fontFamily: SYSTEM_MONO,
      fontWeight: weights[weight],
      ...FONT_PADDING,
    };
  const faces = fonts?.[font] ?? fonts?.body;
  if (!faces) return { fontWeight: weights[weight] };
  const exact = faces[weight];
  return exact ? { fontFamily: exact, ...FONT_PADDING } : { fontFamily: faces.regular, fontWeight: weights[weight], ...FONT_PADDING };
};

/**
 * A negative letter spacing for text in the system font. iOS already spaces that font at every size, and any value, 0 too,
 * comes on top or turns it off, so there it is left out.
 */
export const tightened = (letterSpacing: number | undefined, os: string = SYSTEM.os) => (os === PLATFORM.ios ? undefined : letterSpacing);

/** Letter spacing for a step: the app's own `tracking`, else ours, which on iOS is for fonts of the app only. */
export const trackingOf = (
  { tracking, fonts }: Theme['typography'],
  size: TextSize,
  font: FontRole = 'body',
  os: string = SYSTEM.os
): number | undefined => tracking?.[size] ?? (fonts?.[font] || fonts?.body ? TRACKING?.[size] : tightened(TRACKING?.[size], os));

/** Text style helper used across components: size, line height, tracking, family and weight for a role, and the text color. */
export const textStyle = (theme: Theme, size: TextSize, weight: TextWeight = 'regular', font: FontRole = 'body'): TextStyle => {
  const { fonts, sizes, lineHeights } = theme.typography;
  const lineHeight = lineHeights?.[size];
  // A face for titles only leaves the small ones to the body's.
  const from = fonts?.[font]?.from;
  const face = from && sizes[size] < sizes[from] ? 'body' : font;
  const letterSpacing = trackingOf(theme.typography, size, face);
  return {
    fontSize: sizes[size],
    ...(lineHeight !== undefined && { lineHeight }),
    ...(letterSpacing !== undefined && { letterSpacing }),
    ...fontFace(theme, weight, face),
    ...(font === 'numeric' && TABULAR),
    color: theme.colors.text,
  };
};

/** The level `steps` up the elevation scale (down when negative), stopping at its ends: a hovered card's lift. */
export const stepShadow = (level: ShadowLevel, steps: number): ShadowLevel => {
  const at = SHADOW_LEVELS.indexOf(level) + steps;
  return SHADOW_LEVELS[clamp(at, 0, SHADOW_LEVELS.length - 1)] ?? level;
};

/**
 * A style sheet built from the theme, once per theme: `const themed = createStyles((t) => ({ row: { gap: t.spacing.sm } }))`,
 * then `themed(theme).row` in render. `useTheme` returns one object per theme, so the sheet is made once and reused.
 */
export const createStyles = <S extends Record<string, ViewStyle | TextStyle | ImageStyle>>(factory: (theme: Theme) => S) => {
  const cache = new WeakMap<Theme, Readonly<S>>();
  return (theme: Theme): Readonly<S> => {
    let sheet = cache.get(theme);
    if (!sheet) {
      sheet = StyleSheet.create(factory(theme));
      cache.set(theme, sheet);
    }
    return sheet;
  };
};

// Method syntax on purpose: TypeScript checks it bivariantly, so the DOM's MutationObserver (where present) fits this shape.
interface PageObserver {
  observe(target: object, options: typeof PAGE_DIRECTION): void;
  disconnect(): void;
}

const PAGE_DIRECTION = { attributes: true, attributeFilter: ['dir'] };

/** Calls `onChange` when the page's `dir` changes. A phone's direction changes with a restart only. */
export const watchDirection = (onChange: () => void) => {
  const page: { documentElement?: object } | undefined = Reflect.get(globalThis, 'document');
  const Observer: (new (then: () => void) => PageObserver) | undefined = Reflect.get(globalThis, 'MutationObserver');
  if (!IS_WEB || !page?.documentElement || !Observer) return () => undefined;
  const observer = new Observer(onChange);
  observer.observe(page.documentElement, PAGE_DIRECTION);
  return () => observer.disconnect();
};

/** The app's own direction: `I18nManager.isRTL` on iOS and Android, the page's `dir` on the web (where React Native Web has no RTL flag). */
export const getSystemDirection = (): LayoutDirection => {
  if (!IS_WEB) return I18nManager.isRTL ? 'rtl' : 'ltr';
  // Reflect.get type-checks with and without the DOM types, so apps with either can compile the source.
  const doc: { documentElement?: { dir?: string }; dir?: string } | undefined = Reflect.get(globalThis, 'document');
  return (doc?.documentElement?.dir || doc?.dir) === 'rtl' ? 'rtl' : 'ltr';
};
