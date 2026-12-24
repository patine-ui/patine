import { GRID_RANK } from '@/core/a11y/a11y.constants';
import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { useGridCell } from '@/core/a11y/hooks/useFocusGrid';
import type { GridCellProps } from '@/core/core.types';
import { Touchable } from '@/core/primitives/Touchable';

/** A Touchable in a `useFocusGrid`: a gridcell on the web (or an option, in a column to pick from), a button on phones. */
export const GridCell = ({ grid, selected, role = GRID_ROLE.cell, ...rest }: GridCellProps) => {
  const cell = useGridCell(grid, { rank: selected ? GRID_RANK.selected : GRID_RANK.plain, disabled: !!rest.disabled });
  return <Touchable feedback={selected ? 'stay' : 'select'} {...rest} {...cell} role={role} aria-selected={selected} />;
};
