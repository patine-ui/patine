import type { FeedbackEvent } from '@/core/feedback/feedback.types';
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

/** What a toast sounds and feels like as it comes. */
export const TOAST_FEEDBACK: Record<ToastType, FeedbackEvent | null> = {
  default: 'pop',
  success: 'success',
  error: 'error',
  warning: 'pop',
  info: 'pop',
  loading: null,
};

/** The letter in the status icon. `success` has the drawn check, `loading` a spinner and `default` nothing. */
export const TOAST_GLYPH: Partial<Record<ToastType, string>> = { error: '!', warning: '!', info: 'i' };

export const TOAST_LOOK: ToastLook = {
  radius: 'lg',
  shadow: 'lg',
  align: 'center',
  maxWidth: 420,
};

/** A toast a mouse is on rises this much, in points. */
export const TOAST_HOVER_RISE = 2;
