import { ICON_POSITION } from '@/core/core.constants';
import type { DisclosureLook } from '@/core/core.types';
import type { TextSize } from '@/core/theme/theme.types';

/** The type-scale step each heading level draws at. */
export const HEADING_SIZE = {
  1: '3xl',
  2: '2xl',
  3: 'xl',
  4: 'lg',
} as const satisfies Record<number, TextSize>;

/** ReadMore: how much shows at first, and its button, a label with a chevron that turns over. */
export const READ_MORE_LINES = 3;
export const READ_MORE_LOOK: DisclosureLook = {
  iconPosition: ICON_POSITION.end,
  rotation: { closed: 0, open: 180 },
  labelWeight: 'medium',
};
