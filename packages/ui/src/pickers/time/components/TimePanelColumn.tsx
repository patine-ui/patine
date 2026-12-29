import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { gridKeys, useFocusGrid } from '@/core/a11y/hooks/useFocusGrid';
import { GridCell } from '@/core/components/GridCell';
import { IS_WEB } from '@/core/core.constants';
import { OwnScroll } from '@/core/primitives/OwnScroll';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { VirtualList } from '@/core/primitives/VirtualList';
import { useTimePanelColumn } from '@/pickers/time/hooks/useTimePanelColumn';
import { CELL_FEEL } from '@/pickers/time/time.constants';
import { styles, themed } from '@/pickers/time/time.styles';
import type { TimePanelColumnProps } from '@/pickers/time/time.types';
import { getColumnHeight, getPanelCellLabel } from '@/pickers/time/time.utils';

/** One column of a time panel: hours, minutes, seconds or AM/PM, each a cell to click, under its unit when it has one. */
export const TimePanelColumn = ({ column, visibleRows, theme }: TimePanelColumnProps) => {
  const list = useTimePanelColumn(column, visibleRows);
  const grid = useFocusGrid();
  return (
    <View role={GRID_ROLE.listbox} aria-label={IS_WEB ? column['aria-label'] : undefined} {...gridKeys(grid)} style={styles.panelColumn}>
      {column.suffix ? (
        <Text theme={theme} size="sm" color="textSecondary" style={styles.panelHeader} aria-hidden>
          {column.suffix}
        </Text>
      ) : null}
      <OwnScroll>
        <VirtualList
          ref={list.ref}
          data={list.items}
          keyExtractor={(item) => String(item.value)}
          getItemLayout={list.getItemLayout}
          initialScrollIndex={list.initialIndex}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
          style={[styles.panelList, getColumnHeight(visibleRows)]}
          testID={column.testID}
          renderItem={({ item }) => {
            const selected = item.value === list.selected;
            return (
              <GridCell
                grid={grid}
                selected={selected}
                // A choice ticks, as a wheel's row does; scrolling the column chooses nothing and is silent.
                feedback={selected ? 'stay' : 'tick'}
                theme={theme}
                pressFeel={CELL_FEEL}
                disabled={item.disabled}
                onPress={() => column.onValueChange(item.value)}
                role={GRID_ROLE.option}
                aria-label={getPanelCellLabel(column, item.label)}
                style={[styles.cell, themed(theme).cell, selected && themed(theme).cellOn]}
              >
                <Text theme={theme} font="numeric" weight={selected ? 'semibold' : 'regular'} color={selected ? 'onPrimary' : 'text'}>
                  {item.label}
                </Text>
              </GridCell>
            );
          }}
        />
      </OwnScroll>
    </View>
  );
};
