import type { ButtonLook } from './button.types';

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

/** What was there leaves in this long before what comes next is seen: two words never stand on each other, in ms. */
export const WORD_OUT_MS = 80;

/** How long a finished button shows its check or cross before it's a button again, in ms. */
export const STATUS_HOLD_MS = 1800;

/**
 * The drawn check and cross: the box, the stroke, and each stroke's start, length and angle in degrees at that weight, in the order it's drawn. Lengths are
 * whole points: a browser rounds a box to them, and the check's elbow would come apart.
 */
export const MARK_SIZE = 18;
export const MARK_STROKE = 2;
export const MARK_STROKES = {
  success: [
    { x: 3.3, y: 9.3, length: 6, angle: 45 },
    { x: 6.2, y: 13.6, length: 12, angle: -49 },
  ],
  error: [
    { x: 4.4, y: 4.4, length: 13, angle: 45 },
    { x: 4.4, y: 13.6, length: 13, angle: -45 },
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

/** A button's sizes and shape. Heights are per size; the icon sizes take theirs, square. */
export const BUTTON_LOOK: ButtonLook = {
  heights: { sm: 36, default: 44, lg: 52 },
  paddingX: { sm: 14, default: 18, lg: 24 },
  radius: 'full',
  pillFrom: 16,
  sockets: { sm: 24, default: 28, lg: 34 },
  textSize: { sm: 'sm', default: 'md', lg: 'md' },
  weight: 'semibold',
  shadow: 'sm',
};
