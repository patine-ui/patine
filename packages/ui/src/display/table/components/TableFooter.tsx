import { View } from '@/core/primitives/View';
import type { Theme } from '@/core/theme/theme.types';
import { styles, themed } from '@/display/table/table.styles';
import type { TableColumn, TableProps } from '@/display/table/table.types';
import { cellBox } from '@/display/table/table.utils';
import { TableText } from './TableText';

interface TableFooterProps<T> {
  columns: ReadonlyArray<TableColumn<T>>;
  rows: T[];
  selectable: boolean;
  theme: Theme;
  slots: TableProps<T>['styles'];
}

/** The columns' totals, when at least one has them. */
export const TableFooter = <T,>({ columns, rows, selectable, theme, slots }: TableFooterProps<T>) => {
  const sheet = themed(theme);
  if (columns.every((column) => column.footer === undefined)) return null;
  return (
    <View role="row" style={[styles.row, sheet.row, sheet.footer, slots?.footer]}>
      {selectable ? <View role="cell" style={styles.selectCell} /> : null}
      {columns.map((column) => {
        const total = typeof column.footer === 'function' ? column.footer(rows) : column.footer;
        return (
          <View key={column.key} role="cell" accessible={total !== undefined} style={cellBox(column, theme)}>
            {typeof total === 'string' || typeof total === 'number' ? <TableText value={total} align={column.align} strong /> : total}
          </View>
        );
      })}
    </View>
  );
};
