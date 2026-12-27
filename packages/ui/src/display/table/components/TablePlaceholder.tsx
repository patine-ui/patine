import { View } from '@/core/primitives/View';
import type { Theme } from '@/core/theme/theme.types';
import { SKELETON_ROWS } from '@/display/table/table.constants';
import { styles, themed } from '@/display/table/table.styles';
import type { TableColumn } from '@/display/table/table.types';
import { cellBox } from '@/display/table/table.utils';
import { Skeleton } from '@/feedback/skeleton/Skeleton';

interface TablePlaceholderProps<T> {
  columns: ReadonlyArray<TableColumn<T>>;
  selectable: boolean;
  theme: Theme;
}

/** Rows to come, while the first ones load. */
export const TablePlaceholder = <T,>({ columns, selectable, theme }: TablePlaceholderProps<T>) => {
  const sheet = themed(theme);
  return SKELETON_ROWS.map((width, index) => (
    <View key={width} aria-hidden style={[styles.row, sheet.row, index < SKELETON_ROWS.length - 1 && sheet.hairline]}>
      {selectable ? <View style={styles.selectCell} /> : null}
      {columns.map((column) => (
        <View key={column.key} style={cellBox(column, theme)}>
          <Skeleton width={width} height={12} />
        </View>
      ))}
    </View>
  ));
};
