import { createContext } from 'react';

import type { SharedValue } from 'react-native-reanimated';

/** Where a row stands in its List. */
export interface ListRowPlace {
  id: string;
  /** The row above; null for the first, which draws no line over it */
  before: string | null;
  last: boolean;
  /** What is round the row answers a mouse and a press for all of it, so the row's own button doesn't tint a part of it */
  grounded?: boolean;
  /** The rows that have come loose, under a mouse, in a hand or open: the lines beside them go */
  loose: SharedValue<readonly string[]> | null;
}

export const ALONE: ListRowPlace = { id: '', before: null, last: true, loose: null };

export const GROUNDED: ListRowPlace = { ...ALONE, grounded: true };

export const ListRowContext = createContext(ALONE);
