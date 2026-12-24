import { IS_WEB } from '@/core/core.constants';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useLabels } from '@/core/theme/ThemeProvider';
import type { Theme } from '@/core/theme/theme.types';
import type { useTableSelection } from '@/display/table/hooks/useTableSelection';
import { styles, themed } from '@/display/table/table.styles';
import type { TableColumn, TableProps, TableSort } from '@/display/table/table.types';
import { cellBox, getAriaSort, getSortLabel, nextSort } from '@/display/table/table.utils';
import { HeaderTitle } from './HeaderTitle';
import { SelectCell } from './SelectCell';

interface TableHeaderProps<T> {
  columns: ReadonlyArray<TableColumn<T>>;
  sort: TableSort | null;
  onSort: (sort: TableSort | null) => void;
  /** Its rows can be selected, and all of them from here */
  selection?: ReturnType<typeof useTableSelection>;
  /** There is no row to select */
  empty: boolean;
  /** It stays while the rows scroll under it */
  pinned: boolean;
  theme: Theme;
  slots: TableProps<T>['styles'];
}

/** The columns' titles. One that sorts is a button. */
export const TableHeader = <T,>({ columns, sort, onSort, selection, empty, pinned, theme, slots }: TableHeaderProps<T>) => {
  const words = useLabels();
  const sheet = themed(theme);
  const headerTitle = (column: TableColumn<T>) => (
    <HeaderTitle
      title={column.title}
      align={column.align}
      sortable={column.sortable}
      sort={column.sortable && sort?.key === column.key ? sort : null}
      style={slots?.headerCell}
    />
  );

  return (
    <View role="row" style={[styles.row, sheet.header, sheet.hairline, pinned && sheet.pinned, slots?.header]}>
      {selection ? (
        <SelectCell
          role="columnheader"
          checked={selection.all}
          label={words.table.selectAll}
          disabled={empty}
          onToggle={selection.toggleAll}
        />
      ) : null}
      {columns.map((column) =>
        column.sortable ? (
          <Touchable
            key={column.key}
            role="columnheader"
            aria-sort={getAriaSort(sort, column.key)}
            // Phones have no word for a sorted column, so the arrow is read with its title.
            aria-label={IS_WEB ? undefined : getSortLabel(sort, column)}
            focusRing="inset"
            onPress={() => onSort(nextSort(sort, column.key))}
            style={cellBox(column, theme)}
          >
            {headerTitle(column)}
          </Touchable>
        ) : (
          <View key={column.key} role="columnheader" accessible style={cellBox(column, theme)}>
            {headerTitle(column)}
          </View>
        )
      )}
    </View>
  );
};
