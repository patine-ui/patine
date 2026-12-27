import type { MonthDisplay } from './month.types';

export const MONTH_DISPLAY = {
  wheel: 'wheel',
  grid: 'grid',
} as const;

export const DEFAULT_MONTH_DISPLAY: MonthDisplay = MONTH_DISPLAY.grid;

/** Four rows of three, for the months and for a page of years. */
export const MONTH_GRID_HEIGHT = 224;
