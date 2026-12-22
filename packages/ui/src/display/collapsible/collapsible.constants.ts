import { ICON_POSITION } from '@/core/core.constants';
import type { CollapsibleLook } from './collapsible.types';

/** A chevron after the label that flips up when open. */
export const COLLAPSIBLE_LOOK: CollapsibleLook = {
  iconPosition: ICON_POSITION.end,
  rotation: { closed: 0, open: 180 },
  minHeight: 44,
  labelWeight: 'medium',
};
