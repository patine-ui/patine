import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { gridKeys, useFocusGrid } from '@/core/a11y/hooks/useFocusGrid';
import { GridCell } from '@/core/components/GridCell';
import { GridMarker } from '@/core/components/GridMarker';
import { IS_WEB } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { DAY_FEEL, QUICK_GRID_COLUMNS } from '@/pickers/calendar/calendar.constants';
import { styles, themed } from '@/pickers/calendar/calendar.styles';
import type { QuickGridProps } from '@/pickers/calendar/calendar.types';
import { chunkRows, getGridHeight } from '@/pickers/calendar/calendar.utils';

/** The 4×3 month or year grid shown after tapping the title. */
export const QuickGrid = ({ label, cells, height, onSelect, theme, slots }: QuickGridProps) => {
  const grid = useFocusGrid();
  const rows = chunkRows(cells);
  const at = cells.findIndex((cell) => cell.selected);
  return (
    <View
      role={GRID_ROLE.grid}
      aria-label={IS_WEB ? label : undefined}
      {...gridKeys(grid)}
      style={[getGridHeight(height), themed(theme).quickGrid]}
    >
      <View style={styles.quickCells}>
        {at >= 0 ? (
          <GridMarker key={cells[0]?.key} index={at} columns={QUICK_GRID_COLUMNS} rows={rows.length}>
            <View style={[styles.quickMark, themed(theme).round, themed(theme).quickOn]} />
          </GridMarker>
        ) : null}
        {rows.map((row) => (
          <View key={row[0]?.key} role={GRID_ROLE.row} style={styles.week}>
            {row.map((cell) => (
              <GridCell
                key={cell.key}
                grid={grid}
                selected={cell.selected}
                theme={theme}
                pressFeel={DAY_FEEL}
                disabled={cell.disabled}
                onPress={() => onSelect(cell.value)}
                style={[styles.quickCell, themed(theme).round, slots?.gridCell]}
              >
                <Text
                  theme={theme}
                  weight={cell.selected ? 'semibold' : 'regular'}
                  color={cell.selected ? 'onPrimary' : 'text'}
                  style={slots?.gridCellText}
                >
                  {cell.label}
                </Text>
              </GridCell>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};
