import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { gridKeys, useFocusGrid } from '@/core/a11y/hooks/useFocusGrid';
import { GridCell } from '@/core/components/GridCell';
import { IS_WEB } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles, themed } from '@/pickers/calendar/calendar.styles';
import type { QuickGridProps } from '@/pickers/calendar/calendar.types';
import { chunkRows, getGridHeight } from '@/pickers/calendar/calendar.utils';

/** The 4×3 month or year grid shown after tapping the title. */
export const QuickGrid = ({ label, cells, height, onSelect, theme, slots }: QuickGridProps) => {
  const grid = useFocusGrid();
  return (
    <View
      role={GRID_ROLE.grid}
      aria-label={IS_WEB ? label : undefined}
      {...gridKeys(grid)}
      style={[styles.quickGrid, getGridHeight(height), themed(theme).quickGrid]}
    >
      {chunkRows(cells).map((row) => (
        <View key={row[0]?.key} role={GRID_ROLE.row} style={styles.week}>
          {row.map((cell) => (
            <GridCell
              key={cell.key}
              grid={grid}
              selected={cell.selected}
              theme={theme}
              disabled={cell.disabled}
              onPress={() => onSelect(cell.value)}
              style={[styles.quickCell, themed(theme).round, cell.selected && themed(theme).quickOn, slots?.gridCell]}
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
  );
};
