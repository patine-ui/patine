import type { Design } from '@/core/theme/theme.types';
import type { ButtonDesign } from './button.types';

/** shadcn/ui's variant names, so code written for shadcn reads the same here. */
export const BUTTON_VARIANT = {
  default: 'default',
  secondary: 'secondary',
  outline: 'outline',
  ghost: 'ghost',
  destructive: 'destructive',
  link: 'link',
} as const;

/** What a button's work is doing: the names TanStack Query's mutations and React's actions use, so their status passes straight in. */
export const BUTTON_STATUS = {
  idle: 'idle',
  pending: 'pending',
  success: 'success',
  error: 'error',
} as const;

/** How long a finished button shows its check or cross before it's a button again, in ms. */
export const STATUS_HOLD_MS = 1800;

/** The drawn check and cross: the box, the stroke, and each stroke's start, length and angle, in the order it's drawn. */
export const MARK_SIZE = 18;
export const MARK_STROKE = 2;
export const MARK_STROKES = {
  success: [
    { x: 3.5, y: 9.5, length: 5.7, angle: '45deg' },
    { x: 6.2, y: 13.6, length: 11.6, angle: '-49deg' },
  ],
  error: [
    { x: 4.5, y: 4.5, length: 12.7, angle: '45deg' },
    { x: 4.5, y: 13.5, length: 12.7, angle: '-45deg' },
  ],
} as const;

/** `icon`, `icon-sm` and `icon-lg` are square buttons for a lone icon, as tall as `default`, `sm` and `lg`; give them an `aria-label`. */
export const BUTTON_SIZE = {
  sm: 'sm',
  default: 'default',
  lg: 'lg',
  icon: 'icon',
  iconSm: 'icon-sm',
  iconLg: 'icon-lg',
} as const;

/** The text size each square size is as tall as. */
export const ICON_BUTTON_SIDE = {
  [BUTTON_SIZE.icon]: BUTTON_SIZE.default,
  [BUTTON_SIZE.iconSm]: BUTTON_SIZE.sm,
  [BUTTON_SIZE.iconLg]: BUTTON_SIZE.lg,
} as const;

/** How each design sizes and shapes a button. Heights are per size; the icon sizes take theirs, square. */
export const BUTTON_DESIGN: Record<Design, ButtonDesign> = {
  brand: {
    heights: { sm: 36, default: 44, lg: 52 },
    paddingX: { sm: 14, default: 18, lg: 24 },
    radius: 'md',
    textSize: { sm: 'sm', default: 'md', lg: 'md' },
    weight: 'semibold',
    shadow: 'xs',
  },
  ios: {
    heights: { sm: 34, default: 44, lg: 50 },
    paddingX: { sm: 12, default: 16, lg: 20 },
    radius: 'md',
    textSize: { sm: 'sm', default: 'md', lg: 'lg' },
    weight: 'semibold',
    shadow: 'none',
  },
  material: {
    heights: { sm: 32, default: 40, lg: 56 },
    paddingX: { sm: 12, default: 24, lg: 28 },
    radius: 'full',
    textSize: { sm: 'sm', default: 'sm', lg: 'md' },
    weight: 'medium',
    shadow: 'none',
  },
  web: {
    heights: { sm: 32, default: 36, lg: 40 },
    paddingX: { sm: 12, default: 16, lg: 24 },
    radius: 'sm',
    textSize: { sm: 'sm', default: 'sm', lg: 'md' },
    weight: 'medium',
    shadow: 'xs',
  },
};
