import type { HeaderLook } from './header.types';

export const HEADER_SIZE = {
  default: 'default',
  /** A big title under the bar */
  large: 'large',
} as const;

export const HEADER_LOOK: HeaderLook = {
  height: 56,
  titleSize: 'lg',
  titleWeight: 'semibold',
  largeSize: '3xl',
};
