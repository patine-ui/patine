import type { BadgeLook } from './badge.types';

/** A Pill's shape at a caption's size. */
export const BADGE_LOOK: BadgeLook = { radius: 'full', textSize: 'xs', weight: 'medium', paddingY: 3 };

/** shadcn/ui's badge variants, plus success and warning for statuses. */
export const BADGE_VARIANT = {
  default: 'default',
  secondary: 'secondary',
  outline: 'outline',
  destructive: 'destructive',
  success: 'success',
  warning: 'warning',
} as const;
