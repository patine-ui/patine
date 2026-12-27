import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps } from '@/core/core.types';
import type { PaginationLabels } from '@/core/theme/labels.types';
import type { Theme } from '@/core/theme/theme.types';

export type PaginationSlot = 'page' | 'pageLabel' | 'marker' | 'status';

export interface PaginationProps extends Omit<ViewProps, 'children'>, ThemableProps {
  /** How many pages there are */
  pageCount: number;
  /** The current page, from 1, controlled */
  page?: number;
  /** The first page when uncontrolled. Default: 1 */
  defaultPage?: number;
  /** Called with the page the user goes to */
  onPageChange?: (page: number) => void;
  /** Pages shown on each side of the current one. Default: 1 */
  siblingCount?: number;
  /** Pages always shown at each end. Default: 1 */
  boundaryCount?: number;
  /** 'numbers': page buttons with ellipses. 'compact': Previous, "Page 3 of 10", Next, for a phone. Default: 'numbers' */
  variant?: 'numbers' | 'compact';
  /** Hides the words on Previous and Next, keeping the arrows. Default: false */
  iconOnly?: boolean;
  /** Dims it and ignores input. Default: false */
  disabled?: boolean;
  /** Its built-in text, for translation */
  labels?: Partial<PaginationLabels>;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<PaginationSlot>;
}

export interface PaginationLook {
  /** A page's height, and its width while the number fits */
  side: number;
  /** The room a digit takes, and the space around the number */
  digit: number;
  padding: number;
  radius: keyof Theme['radius'];
  /** What slides behind the current page, and that page's number */
  marker: keyof Theme['colors'];
  current: keyof Theme['colors'];
}

/** The grid the pages stand in: every place the same size, so the marker's is known without measuring each. */
export interface PageGrid {
  /** The pages' own width, once laid out */
  room: number;
  width: number;
  height: number;
  gap: number;
  rtl: boolean;
}

/** A page number, or a gap of pages left out. */
export type PageItem = number | 'start-ellipsis' | 'end-ellipsis';

export type { PaginationLabels } from '@/core/theme/labels.types';
