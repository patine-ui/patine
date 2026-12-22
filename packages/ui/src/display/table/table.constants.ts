import type { TableLook } from './table.types';

/** Outlined, with a tinted header. */
export const TABLE_LOOK: TableLook = {
  headerHeight: 40,
  rowHeight: 48,
  headerFill: 'surface',
  cellSize: 'sm',
  radius: 'md',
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
