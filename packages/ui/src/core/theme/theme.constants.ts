import type { TextStyle } from 'react-native';

import { DURATION, SIGNATURE_SPRINGS } from '@/core/animation/animation.constants';
import type { Theme } from './theme.types';

export const COLOR_SCHEME = {
  auto: 'auto',
  light: 'light',
  dark: 'dark',
} as const;

/** The type scale's steps, small to large. `display` is a KPI or balance, `hero` the one number a screen is about. */
export const TEXT_SIZE = {
  xs: 'xs',
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'xl',
  '2xl': '2xl',
  '3xl': '3xl',
  display: 'display',
  hero: 'hero',
} as const;

export const TEXT_WEIGHT = {
  regular: 'regular',
  medium: 'medium',
  semibold: 'semibold',
  bold: 'bold',
} as const;

export const FONT_ROLE = {
  body: 'body',
  heading: 'heading',
  display: 'display',
  numeric: 'numeric',
  mono: 'mono',
} as const;

/** Text that can't be seen. Android draws a field in its own color when it is told a wholly clear one, so this is one step from it. */
export const UNSEEN_INK = 'rgba(0, 0, 0, 0.01)';

/** Digits of one width, so amounts line up in columns and a ticking timer doesn't jitter. */
export const TABULAR: TextStyle = { fontVariant: ['tabular-nums'] };

export const DENSITY = {
  comfortable: 'comfortable',
  compact: 'compact',
} as const;

/** The elevation scale, flat to floating. Cards rest on `xs`, menus and popovers float on `lg`, dialogs on `xl`. */
export const SHADOW_LEVEL = {
  none: 'none',
  xs: 'xs',
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'xl',
} as const;

/** The scale in order, for stepping up or down it. */
export const SHADOW_LEVELS = Object.values(SHADOW_LEVEL);

/** Hairline-soft, low layers tinted with the near-black ink, never a hard drop. */
const SHADOWS: Theme['shadows'] = {
  none: 'none',
  xs: '0px 1px 2px rgba(11,11,12,0.05)',
  sm: '0px 1px 2px rgba(11,11,12,0.06), 0px 2px 6px -1px rgba(11,11,12,0.06)',
  md: '0px 2px 4px -1px rgba(11,11,12,0.05), 0px 8px 16px -4px rgba(11,11,12,0.08)',
  lg: '0px 4px 8px -2px rgba(11,11,12,0.06), 0px 16px 32px -8px rgba(11,11,12,0.14)',
  xl: '0px 8px 16px -4px rgba(11,11,12,0.08), 0px 28px 56px -12px rgba(11,11,12,0.22)',
};

/** Letter spacing per step where the theme sets none, in points. iOS spaces its own font by itself: see `trackingOf`. */
export const TRACKING: Theme['typography']['tracking'] = { lg: -0.1, xl: -0.2, '2xl': -0.4, '3xl': -0.6, display: -0.8, hero: -1.4 };

const SHARED_TOKENS: Omit<Theme, 'dark' | 'colors' | 'chart'> = {
  radius: { sm: 12, md: 16, lg: 24, full: 999, sheet: 32 },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
  typography: {
    sizes: { xs: 11, sm: 13, md: 16, lg: 19, xl: 22, '2xl': 26, '3xl': 32, display: 40, hero: 60 },
    weights: { regular: '400', medium: '500', semibold: '600', bold: '700' },
  },
  density: DENSITY.comfortable,
  animation: { duration: DURATION.base },
  motion: { springs: SIGNATURE_SPRINGS },
  shadows: SHADOWS,
};

/** One accent, two ways round: the lime is the mark on ink in light, and the fill under ink in dark, so it reads as text and edges in both. */
export const lightTheme: Theme = {
  dark: false,
  colors: {
    background: '#FFFFFF',
    surface: '#F1F1EF',
    sheet: '#FFFFFF',
    fill: '#E5E5E2',
    text: '#0B0B0C',
    textSecondary: '#68686D',
    textDisabled: '#B4B4B8',
    primary: '#0B0B0C',
    onPrimary: '#C4F82A',
    primaryText: '#0B0B0C',
    primaryMuted: 'rgba(11,11,12,0.07)',
    border: 'rgba(11,11,12,0.08)',
    outline: '#83838A',
    backdrop: 'rgba(11,11,12,0.48)',
    indicator: 'rgba(11,11,12,0.05)',
    handle: '#83838A',
    hover: 'rgba(11,11,12,0.04)',
    ripple: 'rgba(11,11,12,0.10)',
    danger: '#B02C23',
    onDanger: '#FFFFFF',
    success: '#436E0C',
    warning: '#8A5204',
    media: '#000000',
    onMedia: '#FFFFFF',
    scrim: 'rgba(0,0,0,0.45)',
    knob: '#FFFFFF',
    rating: '#B87900',
    fillDivider: 'rgba(255,255,255,0.35)',
    onMediaMuted: 'rgba(255,255,255,0.72)',
    mediaTrack: 'rgba(255,255,255,0.32)',
  },
  // Okabe–Ito, darkened where needed to read on white: blue, vermillion, bluish green, reddish purple, orange, sky blue, ochre, grey.
  chart: ['#0072B2', '#D55E00', '#009E73', '#CC79A7', '#C77C00', '#3A9AD9', '#8C6D1F', '#6B6B6B'],
  ...SHARED_TOKENS,
};

/** How strong the soft tint of an app's own primary is: on a light page, on a dark one, and for a primary too near its page to show at that. */
export const PRIMARY_TINT = { light: 0.1, dark: 0.16, faint: 0.32 } as const;

export const darkTheme: Theme = {
  dark: true,
  colors: {
    background: '#09090A',
    surface: '#131315',
    sheet: '#1B1B1E',
    fill: '#27272B',
    text: '#F6F6F3',
    textSecondary: '#9B9BA1',
    textDisabled: '#56565C',
    primary: '#C4F82A',
    onPrimary: '#0B0B0C',
    primaryText: '#C4F82A',
    primaryMuted: 'rgba(196,248,42,0.16)',
    border: 'rgba(255,255,255,0.09)',
    outline: '#74747B',
    backdrop: 'rgba(0,0,0,0.6)',
    indicator: 'rgba(255,255,255,0.06)',
    handle: '#74747B',
    hover: 'rgba(255,255,255,0.05)',
    ripple: 'rgba(255,255,255,0.14)',
    danger: '#FF7B70',
    onDanger: '#1F0705',
    success: '#A8D46A',
    warning: '#F2C94C',
    media: '#000000',
    onMedia: '#FFFFFF',
    scrim: 'rgba(0,0,0,0.45)',
    knob: '#FFFFFF',
    rating: '#FFC23D',
    fillDivider: 'rgba(0,0,0,0.25)',
    onMediaMuted: 'rgba(255,255,255,0.72)',
    mediaTrack: 'rgba(255,255,255,0.32)',
  },
  // The same hues, lightened to read on the dark background.
  chart: ['#56B4E9', '#FF8A4C', '#2FD3A0', '#E6A1CA', '#F2B53A', '#9AD4FF', '#F0E442', '#B4BCB8'],
  ...SHARED_TOKENS,
};
