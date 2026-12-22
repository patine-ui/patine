import type React from 'react';

import type { ButtonProps, ButtonVariant } from '@/actions/button/button.types';
import type { ValueOf } from '@/core/core.types';
import type { ICON_BUTTON_SHAPE, ICON_BUTTON_SIZE } from './iconbutton.constants';

export type IconButtonSize = keyof typeof ICON_BUTTON_SIZE;
export type IconButtonShape = ValueOf<typeof ICON_BUTTON_SHAPE>;

/** Button's other props pass through: `status` and `loading` show the work in place, `href` makes it a link. */
export interface IconButtonProps
  extends Omit<ButtonProps, 'children' | 'size' | 'variant' | 'startIcon' | 'endIcon' | 'styles' | 'aria-label'> {
  /** The icon. An `Icon` without a color takes the variant's */
  children: React.ReactNode;
  /** What it does, for screen readers: there's no text to read. Required */
  'aria-label': string;
  /** 'default' (filled with the primary color), 'secondary', 'outline', 'ghost' or 'destructive'. Default: 'default' */
  variant?: Exclude<ButtonVariant, 'link'>;
  /** 'sm' (36), 'default' (44) or 'lg' (52). Phones get a 44pt touch area at every size. Default: 'default' */
  size?: IconButtonSize;
  /** 'square' with a button's corners, or a 'circle'. Default: 'square' */
  shape?: IconButtonShape;
}
