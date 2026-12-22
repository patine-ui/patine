import type { Design } from '@/core/theme/theme.types';
import type { TableDesign } from './table.types';

/**
 * web: shadcn's Table, gray header text and a line under each row. material: Material's data table, 56dp header and 52dp
 * rows in an outlined box. ios: list-like 44pt rows under a small capitalized header. brand: outlined, a tinted header.
 */
export const TABLE_DESIGN: Record<Design, TableDesign> = {
  brand: { headerHeight: 40, rowHeight: 48, outlined: true, headerFill: 'surface', headerUppercase: false, cellSize: 'sm', radius: 'md' },
  ios: { headerHeight: 32, rowHeight: 44, outlined: false, headerFill: null, headerUppercase: true, cellSize: 'md', radius: 'md' },
  material: { headerHeight: 56, rowHeight: 52, outlined: true, headerFill: null, headerUppercase: false, cellSize: 'sm', radius: 'sm' },
  web: { headerHeight: 40, rowHeight: 48, outlined: false, headerFill: null, headerUppercase: false, cellSize: 'sm', radius: 'md' },
};

/** The checkbox column: a box and the space around it. */
export const SELECT_WIDTH = 48;

/** Placeholder rows while the first data loads, and how wide each one's bars are, so they don't read as a grid. */
export const SKELETON_ROWS = ['72%', '56%', '80%', '64%', '48%'] as const;

/** The header is the first thing in the scroll. */
export const STICKY_HEADER = [0];

/** Rows waiting for the data that replaces them. */
export const STALE_OPACITY = 0.5;

export const SORT_ARROW = { asc: '↑', desc: '↓' } as const;
