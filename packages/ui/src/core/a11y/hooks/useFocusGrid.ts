import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { HostInstance } from 'react-native';

import { GRID_RANK } from '@/core/a11y/a11y.constants';
import { createFocusGrid } from '@/core/a11y/grid.utils';
import { IS_WEB } from '@/core/core.constants';
import type { FocusGrid, GridCellEntry, GridCellFocus, GridCellOptions } from '@/core/core.types';

/**
 * One Tab stop for a grid of cells, arrow keys in two directions inside it, on the web. The grid never changes, so passing
 * it down draws nothing again. Spread `gridKeys` on the view around the cells.
 */
export const useFocusGrid = () => {
  const [grid] = useState(createFocusGrid);
  return grid;
};

/** Spread on the view around a grid's cells. */
export const gridKeys = (grid: FocusGrid) => (IS_WEB ? { onKeyDown: grid.onKeyDown } : {});

const nothing = () => () => {};
const never = () => false;

/** One cell of a `useFocusGrid`: the ref and the props to spread on its Touchable. */
export const useGridCell = (grid: FocusGrid, { value, rank = GRID_RANK.plain, disabled = false }: GridCellOptions = {}): GridCellFocus => {
  const ref = useRef<HostInstance>(null);
  // One entry for the cell's life, kept current: a calendar's cells stay while the month under them changes.
  const cell = useRef<GridCellEntry>({ ref, value, rank, disabled }).current;
  cell.value = value;
  cell.rank = rank;
  cell.disabled = disabled;
  // biome-ignore lint/correctness/useExhaustiveDependencies: the grid reads the cell again when any of these change.
  useLayoutEffect(() => {
    if (IS_WEB) grid.update(cell);
  }, [grid, cell, value, rank, disabled]);
  useLayoutEffect(() => (IS_WEB ? () => grid.remove(cell) : undefined), [grid, cell]);
  const isStop = useSyncExternalStore(IS_WEB ? grid.subscribe : nothing, () => grid.isStop(cell), never);
  const onFocus = useCallback(() => grid.onCellFocus(cell), [grid, cell]);
  return {
    ref,
    focusable: IS_WEB ? isStop && !disabled : undefined,
    onFocus: IS_WEB ? onFocus : undefined,
  };
};
