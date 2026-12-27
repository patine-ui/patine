import { ICON_POSITION } from '@/core/core.constants';
import type { AccordionLook } from './accordion.types';

export const ACCORDION_TYPE = {
  single: 'single',
  multiple: 'multiple',
} as const;

/** Each trigger is a heading of this level, as Radix's are, so screen readers can jump between sections. */
export const HEADING_LEVEL = 3;

/** A chevron at the end that flips up when open. */
export const ACCORDION_LOOK: AccordionLook = {
  iconPosition: ICON_POSITION.end,
  rotation: { closed: 0, open: 180 },
  minHeight: 52,
  labelWeight: 'medium',
};
