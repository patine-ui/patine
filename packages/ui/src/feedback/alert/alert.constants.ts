import type { AlertLook } from './alert.types';

/** A card's corners and hairline, in the variant's color when it has one. */
export const ALERT_LOOK: AlertLook = { radius: 'lg', fill: 'background', titleWeight: 'medium', textSize: 'sm' };

export const ALERT_VARIANT = {
  default: 'default',
  destructive: 'destructive',
  success: 'success',
  warning: 'warning',
} as const;
