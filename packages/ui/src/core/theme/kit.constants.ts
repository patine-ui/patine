import type { KitAccent, KitInk, KitTones } from './kit.types';

/** The signature pieces' own neutrals: a quiet stage, so the one moving thing on it is what the eye finds. */
export const SIGNATURE_INK: Record<'light' | 'dark', KitInk> = {
  light: {
    stage: '#F1F1EF',
    surface: '#FFFFFF',
    raised: '#FFFFFF',
    ink: '#0B0B0C',
    muted: '#6B6B70',
    faint: '#B4B4B8',
    line: 'rgba(11,11,12,0.08)',
    fill: 'rgba(11,11,12,0.05)',
    shadow: 'rgba(11,11,12,0.10)',
  },
  dark: {
    stage: '#09090A',
    surface: '#131315',
    raised: '#1B1B1E',
    ink: '#F6F6F3',
    muted: '#9B9BA1',
    faint: '#56565C',
    line: 'rgba(255,255,255,0.09)',
    fill: 'rgba(255,255,255,0.06)',
    shadow: 'rgba(0,0,0,0.5)',
  },
};

/** What reads on a color of the app's own, tried in this order. One of the last two always does. */
export const ON_ACCENT = ['#FFFFFF', '#0B0B0C', '#000000'] as const;

/** One loud color a piece, never two. `on` is the ink that reads on it at 4.5:1 or more. */
export const SIGNATURE_ACCENTS: Record<KitAccent, Omit<KitTones, 'soft'>> = {
  lime: { color: '#C4F82A', on: '#0B0B0C', glow: 'rgba(196,248,42,0.45)' },
  blue: { color: '#2F62FF', on: '#FFFFFF', glow: 'rgba(47,98,255,0.45)' },
  coral: { color: '#FF5533', on: '#0B0B0C', glow: 'rgba(255,85,51,0.45)' },
  violet: { color: '#8257FF', on: '#FFFFFF', glow: 'rgba(130,87,255,0.45)' },
  mint: { color: '#22D3A0', on: '#0B0B0C', glow: 'rgba(34,211,160,0.45)' },
  amber: { color: '#FFB21A', on: '#0B0B0C', glow: 'rgba(255,178,26,0.45)' },
};

/** The signature pieces' corners. */
export const SIGNATURE_RADII = { chip: 12, control: 16, card: 24, stage: 32 } as const;

/** The light and the shade of a button that stands off the page: along its top and bottom edges, and under it. */
export const RELIEF = {
  face: 'inset 0px 1px 0px rgba(255,255,255,0.2), inset 0px -2px 4px rgba(0,0,0,0.12)',
  under: '0px 1px 2px rgba(0,0,0,0.2), 0px 6px 14px -4px rgba(0,0,0,0.32)',
} as const;
