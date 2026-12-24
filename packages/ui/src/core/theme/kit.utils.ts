import { contrast, paint, READABLE, type Rgba, readColor, toHex } from '@/core/utils/color.utils';
import { ON_ACCENT, SIGNATURE_ACCENTS, SIGNATURE_INK } from './kit.constants';
import type { KitAccent, KitColor, KitInk, KitTones } from './kit.types';
import { darkTheme, lightTheme } from './theme.constants';
import type { Theme } from './theme.types';

const GLOW = 0.45;
const SOFT = 0.16;
/** Red, green and blue nearer than this look like one colour, an accent and the ground it lies on */
const APART = 48;
/** How far a raised surface leans to the ink in the dark, where a shadow can't lift it */
const RAISE = 0.05;
/** How far the stage sinks when the app's page and cards are one colour: lighter schemes need less */
const SINK = { light: 0.055, dark: 0.35 } as const;

/**
 * A colour let through: `alpha` 0 is nothing, 1 the solid colour.
 * @internal
 */
export const wash = ([red, green, blue]: readonly [number, number, number, ...number[]], alpha: number) =>
  `rgba(${red},${green},${blue},${alpha})`;

/**
 * `from` with `amount` (0 to 1) of `to` in it, as `#RRGGBB`.
 * @internal
 */
export const mixColors = (from: string, to: string, amount: number) => {
  const [one, two] = [readColor(from), readColor(to)];
  return one && two ? toHex(paint(two, one, amount)) : from;
};

/**
 * WCAG contrast of two solid colours, 1 to 21; 0 when either can't be read.
 * @internal
 */
export const contrastOf = (a: string, b: string) => {
  const [one, two] = [readColor(a), readColor(b)];
  return one && two ? contrast(one, two) : 0;
};

/**
 * An accent's tones from one colour of the app's. `on` is kept when it reads on the colour.
 * @internal
 */
export const toTones = (color: string, on?: string): KitTones | null => {
  const rgba = readColor(color);
  if (!rgba) return null;
  const solid = toHex(rgba);
  const reads = [on, ...ON_ACCENT].find((ink): ink is string => !!ink && contrastOf(ink, solid) >= READABLE);
  return {
    color: solid,
    on: toHex(readColor(reads) ?? [0, 0, 0, 1]),
    glow: wash(rgba, GLOW),
    soft: wash(rgba, SOFT),
  };
};

const isName = (accent: KitColor): accent is KitAccent => Object.keys(SIGNATURE_ACCENTS).includes(accent);

const fromKit = (name: KitAccent): KitTones => {
  const tones = SIGNATURE_ACCENTS[name];
  return {
    ...tones,
    soft: toTones(tones.color)?.soft ?? tones.glow,
  };
};

/** A piece's accent: the kit's by name, the app's own colour, or the theme's primary when it is left out or can't be read. */
export const resolveAccent = (accent: KitColor | undefined, colors: Theme['colors']): KitTones => {
  if (accent && isName(accent)) return fromKit(accent);
  return (accent && toTones(accent)) || toTones(colors.primary, colors.onPrimary) || fromKit('lime');
};

/** An accent on a ground the piece draws itself, such as a dark bar: swapped with its own ink where it would sink into it. */
export const standOut = <T extends Pick<KitTones, 'color' | 'on'>>(tones: T, ground: string): T | KitTones => {
  const [one, two] = [readColor(tones.color), readColor(ground)];
  // How far apart they are, not their contrast: lime on white has little contrast and is still a colour of its own.
  if (!one || !two || Math.hypot(one[0] - two[0], one[1] - two[1], one[2] - two[2]) >= APART) return tones;
  return toTones(tones.on, tones.color) ?? tones;
};

/**
 * The kit's neutrals in the app's theme. A token the app left alone keeps the kit's own value; one it changed is taken from
 * the theme. The stage always stays a step below a surface and a raised part a step above it, even in a theme that has one
 * colour for all three.
 */
export const resolveInk = ({ colors, dark }: Pick<Theme, 'colors' | 'dark'>): KitInk => {
  const scheme = dark ? 'dark' : 'light';
  const kit = SIGNATURE_INK[scheme];
  const base = (dark ? darkTheme : lightTheme).colors;
  const [page, card] = dark ? (['background', 'surface'] as const) : (['surface', 'background'] as const);
  const changed = (token: keyof Theme['colors']) => colors[token] !== base[token] && readColor(colors[token]) !== null;

  const solid = (token: keyof Theme['colors'], own: string, ground: string) => {
    if (!changed(token)) return own;
    const top = readColor(colors[token]) as Rgba;
    return toHex(paint(top, readColor(ground) as Rgba));
  };
  const clear = (token: keyof Theme['colors'], own: string) => (changed(token) ? colors[token] : own);

  const surface = solid(card, kit.surface, kit.surface);
  const ink = solid('text', kit.ink, surface);
  const stage = solid(page, kit.stage, kit.stage);
  const raised = changed(card) ? (dark ? mixColors(surface, ink, RAISE) : surface) : kit.raised;
  return {
    stage: stage === surface ? mixColors(surface, dark ? ON_ACCENT[2] : ink, SINK[scheme]) : stage,
    surface,
    raised: solid('sheet', raised, surface),
    ink,
    muted: solid('textSecondary', kit.muted, surface),
    faint: solid('textDisabled', kit.faint, surface),
    line: clear('border', kit.line),
    fill: clear('indicator', kit.fill),
    shadow: kit.shadow,
  };
};
