import { BUTTON_SIZE } from '@/actions/button/button.constants';

/** Button's sizes, each to the square Button size as tall as it: 36, 44 and 52. */
export const ICON_BUTTON_SIZE = {
  sm: BUTTON_SIZE.iconSm,
  default: BUTTON_SIZE.icon,
  lg: BUTTON_SIZE.iconLg,
} as const;

export const ICON_BUTTON_SHAPE = {
  square: 'square',
  circle: 'circle',
} as const;
