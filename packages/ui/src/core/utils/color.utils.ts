import { processColor } from 'react-native';

import { IS_WEB } from '@/core/core.constants';

export type Rgba = readonly [red: number, green: number, blue: number, alpha: number];

/** WCAG 2.2 AA for text (1.4.3). */
export const READABLE = 4.5;
/** WCAG 2.2 AA for a control's edge or mark (1.4.11). */
export const SEEN = 3;
/** How many shades to try on the way from a color to the ink. */
const SHADES = 20;

/**
 * Any color a style takes, as numbers; null for one only the platform can read, such as a CSS variable.
 * @internal
 */
export const readColor = (color: unknown): Rgba | null => {
  const value = typeof color === 'string' ? processColor(color) : null;
  if (typeof value !== 'number') return null;
  return [(value >>> 16) & 255, (value >>> 8) & 255, value & 255, (value >>> 24) / 255];
};

/** `top` painted over an opaque `under`, `amount` of it (its own opacity by default). */
export const paint = (top: Rgba, under: Rgba, amount = top[3]): Rgba => {
  const part = (at: 0 | 1 | 2) => under[at] + (top[at] - under[at]) * amount;
  return [part(0), part(1), part(2), 1];
};

const luminance = (rgba: Rgba) => {
  const part = (at: 0 | 1 | 2) => {
    const value = rgba[at] / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * part(0) + 0.7152 * part(1) + 0.0722 * part(2);
};

export const contrast = (color: Rgba, on: Rgba) => {
  const [a, b] = [luminance(paint(color, on)), luminance(on)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

const toHexPart = (part: number) => Math.round(part).toString(16).padStart(2, '0').toUpperCase();

export const toHex = (rgba: Rgba) => `#${rgba.slice(0, 3).map(toHexPart).join('')}`;

/**
 * `color` where it reads as text (4.5:1) on every one of `pages`, bare and under the see-through `tint`; otherwise its nearest
 * shade on the way to `ink` that does. A color that can't be read here comes back as it is.
 */
export const readableShade = (color: string, ink: string, pages: readonly string[], tint: string) => {
  const [from, to, over, ...under] = [color, ink, tint, ...pages].map(readColor);
  if (!from || !to || !over) return color;
  const grounds: Rgba[] = [];
  for (const page of under) {
    if (!page) return color;
    grounds.push(page, paint(over, page));
  }
  const reads = (shade: Rgba) => grounds.every((ground) => contrast(shade, ground) >= READABLE);
  if (reads(from)) return color;
  for (let i = 1; i < SHADES; i++) {
    // Rounded first, so what's checked is what's drawn.
    const hex = toHex(paint(to, from, i / SHADES));
    if (reads(readColor(hex) ?? to)) return hex;
  }
  return ink;
};

/**
 * `color` at `amount` of its opacity, for a tint. Takes any color a style takes; one only the browser can read, such as a CSS
 * variable, is mixed there, and one only a phone can read comes back transparent.
 */
export const fade = (color: string, amount: number) => {
  const rgba = readColor(color);
  if (rgba) return `${toHex(rgba)}${toHexPart(rgba[3] * amount * 255)}`;
  return IS_WEB ? `color-mix(in srgb, ${color} ${amount * 100}%, transparent)` : 'transparent';
};

/** The ink for text on a `fill`: `ink` where it reads, otherwise whichever of `others` reads best. */
export const readableInk = (fill: string, ink: string, others: readonly string[]) => {
  const on = readColor(fill);
  if (!on) return ink;
  const ratioOf = (color: string) => {
    const rgba = readColor(color);
    return rgba ? contrast(rgba, on) : 0;
  };
  if (!readColor(ink) || ratioOf(ink) >= READABLE) return ink;
  return others.reduce((best, other) => (ratioOf(other) > ratioOf(best) ? other : best), ink);
};
