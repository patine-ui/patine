import { BUTTON_LOOK } from '@/actions/button/button.constants';
import type { PaginationLook } from './pagination.types';

export const ELLIPSIS = '…';

/** How far the marker reaches toward the page under the mouse. */
export const MARKER_REACH = 4;

/** Quiet page numbers with one marker behind the current: a tab's corners, since a page is a place rather than a button. */
export const PAGINATION_LOOK: PaginationLook = {
  side: BUTTON_LOOK.heights.default,
  digit: 10,
  padding: 8,
  radius: 'sm',
  marker: 'primaryMuted',
  current: 'primaryText',
};
