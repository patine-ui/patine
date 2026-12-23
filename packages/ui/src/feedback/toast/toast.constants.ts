import type { Theme } from '@/core/theme/theme.types';
import type { ToastLook, ToastType } from './toast.types';

/** sonner's toast types: `toast.success()`, `toast.error()`… `loading` stays until it's updated or closed. */
export const TOAST_TYPE = {
  default: 'default',
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
  loading: 'loading',
} as const;

export const TOAST_POSITION = {
  top: 'top',
  bottom: 'bottom',
} as const;

/** sonner's default: long enough to read a short line. */
export const TOAST_DURATION = 4000;
export const TOAST_MAX = 3;
/** How far (px) a toast slides in from, toward its edge. */
export const TOAST_ENTER_OFFSET = 48;
export const TOAST_ENTER_SCALE = 0.92;
/** A thrown toast keeps going as far as its speed would take it in this long, while it fades. */
export const THROW_MS = 240;
/** How often (ms) a Toaster inside a scrolling page checks that its toasts are still on screen. */
export const TOAST_FOLLOW_MS = 250;
export const TOAST_ICON_SIZE = 20;
/** A one-line toast: room for a 36pt button, whose touch area grows to 44pt. */
export const TOAST_MIN_HEIGHT = 52;

/** The status icon's color, from the theme. */
export const TOAST_ACCENT: Record<ToastType, keyof Theme['colors']> = {
  default: 'text',
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'primaryText',
  loading: 'textSecondary',
};

/** The glyph in the status icon; `loading` shows a spinner and `default` none. */
export const TOAST_GLYPH: Record<ToastType, string | null> = {
  default: null,
  success: '✓',
  error: '!',
  warning: '!',
  info: 'i',
  loading: null,
};

export const TOAST_LOOK: ToastLook = {
  radius: 'lg',
  shadow: 'lg',
  align: 'center',
  maxWidth: 420,
};
