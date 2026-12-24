import { ROW_FEEL } from '@/core/animation/animation.constants';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useLabels } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import { styles, themed } from '@/display/table/table.styles';
import type { TableColumn, TableProps } from '@/display/table/table.types';
import { cellBox, getCellValue } from '@/display/table/table.utils';
import { SelectCell } from './SelectCell';
import { TableText } from './TableText';

interface TableRowProps<T> {
  row: T;
  index: number;
  columns: ReadonlyArray<TableColumn<T>>;
  /** Undefined: the table's rows can't be selected */
  selected?: boolean;
  /** What a screen reader calls it */
  name: string;
  onToggle: () => void;
  onPress?: (row: T, index: number) => void;
  last: boolean;
  striped: boolean;
  theme: Theme;
  slots: TableProps<T>['styles'];
}

/** One row. A press on it and a press on its checkbox are two things, so the checkbox stands beside the button. */
export const TableRow = <T,>({ row, index, columns, selected, name, onToggle, onPress, last, striped, theme, slots }: TableRowProps<T>) => {
  const words = useLabels();
  const sheet = themed(theme);
  const cells = columns.map((column) => {
    const value = getCellValue(row, column);
    return (
      <View key={column.key} role={column.rowHeader ? 'rowheader' : 'cell'} accessible={!onPress} style={cellBox(column, theme)}>
        {column.render ? column.render(row, index) : <TableText value={value} align={column.align} style={slots?.cell} />}
      </View>
    );
  });
  const rowStyle = [styles.row, sheet.row, !last && sheet.hairline, striped && sheet.stripe, selected && sheet.selected, slots?.row];
  if (selected !== undefined)
    return (
      <View role="row" aria-selected={selected} style={rowStyle}>
        <SelectCell role="cell" checked={selected} label={words.table.selectRow.replace('{row}', () => name)} onToggle={onToggle} />
        {onPress ? (
          <Touchable
            role="button"
            pressFeel={ROW_FEEL}
            focusRing="inset"
            onPress={() => onPress(row, index)}
            style={[styles.pressable, sheet.pressable]}
          >
            {cells}
          </Touchable>
        ) : (
          cells
        )}
      </View>
    );
  return onPress ? (
    <Touchable role="row" pressFeel={ROW_FEEL} focusRing="inset" onPress={() => onPress(row, index)} style={rowStyle}>
      {cells}
    </Touchable>
  ) : (
    <View role="row" style={rowStyle}>
      {cells}
    </View>
  );
};
