import { Fragment } from 'react';

import { ROW_FEEL } from '@/core/animation/animation.constants';
import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { IS_WEB } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Scroll } from '@/core/primitives/Scroll';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { Skeleton } from '@/feedback/skeleton/Skeleton';
import { Heading } from '@/foundations/text/Heading';
import { HeaderTitle } from './components/HeaderTitle';
import { SelectCell } from './components/SelectCell';
import { SortedRow } from './components/SortedRow';
import { TableText } from './components/TableText';
import { useRowShifts } from './hooks/useRowShifts';
import { useTableSelection } from './hooks/useTableSelection';
import { SKELETON_ROWS, STALE_OPACITY, STICKY_HEADER, TABLE_LOOK } from './table.constants';
import { styles, themed } from './table.styles';
import type { TableColumn, TableProps, TableSort } from './table.types';
import {
  getAriaSort,
  getCellValue,
  getColumnBox,
  getMaxHeight,
  getRowKey,
  getRowName,
  getSortLabel,
  getTableWidth,
  groupRows,
  nextSort,
  sortRows,
  spanProps,
} from './table.utils';

/**
 * Rows and columns of data: orders, invoices, users. Columns come as data, cells draw as text or any node, headers sort
 * when `sortable`, rows can be pressed and selected, and a footer totals them. Scrolls sideways below `minWidth`, and under
 * its header past `maxHeight`. For thousands of rows, use a virtualized list.
 */
export const Table = <T,>({
  columns,
  data,
  keyExtractor,
  groupBy,
  onRowPress,
  caption,
  striped = false,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  manualSort = false,
  selectable = false,
  selectedKeys,
  defaultSelectedKeys,
  onSelectedKeysChange,
  loading = false,
  maxHeight,
  emptyText: emptyTextProp,
  minWidth,
  theme: themeProp,
  style,
  styles: slots,
  ...rest
}: TableProps<T>) => {
  const words = useLabels();
  const emptyText = emptyTextProp ?? words.table.empty;
  const theme = useTheme(themeProp);
  const [sort, setSort] = useControllableState<TableSort | null>(sortProp, defaultSort, onSortChange);
  const sheet = themed(theme);
  const groups = groupRows(data, manualSort ? data : sortRows(data, columns, sort), groupBy);
  const rows = groups.flatMap((group) => group.rows);
  const keys = rows.map((row, index) => getRowKey(row, index, keyExtractor));
  const selection = useTableSelection(keys, {
    selectedKeys,
    defaultSelectedKeys,
    onSelectedKeysChange,
  });
  const { shifts, onRowHeight } = useRowShifts(keys);
  // The old rows dim while new ones load.
  const stale = useGlowStyle(useSpringTo(loading && rows.length > 0 ? 1 : 0, theme.motion.springs.snap), { from: 1, to: STALE_OPACITY });
  const cellBox = (column: TableColumn<T>) => [getColumnBox(column), styles.cell, sheet.cell, styles[column.align ?? 'start']];

  const headerTitle = (column: TableColumn<T>) => (
    <HeaderTitle
      title={column.title}
      align={column.align}
      sortable={column.sortable}
      sort={column.sortable && sort?.key === column.key ? sort : null}
      style={slots?.headerCell}
    />
  );

  const header = (
    <View role="row" style={[styles.row, sheet.header, sheet.hairline, !!maxHeight && sheet.pinned, slots?.header]}>
      {selectable ? (
        <SelectCell
          role="columnheader"
          checked={selection.all}
          label={words.table.selectAll}
          disabled={rows.length === 0}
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
            onPress={() => setSort(nextSort(sort, column.key))}
            style={cellBox(column)}
          >
            {headerTitle(column)}
          </Touchable>
        ) : (
          <View key={column.key} role="columnheader" accessible style={cellBox(column)}>
            {headerTitle(column)}
          </View>
        )
      )}
    </View>
  );

  const drawRow = (row: T, index: number) => {
    const cells = columns.map((column) => {
      const value = getCellValue(row, column);
      return (
        <View key={column.key} role={column.rowHeader ? 'rowheader' : 'cell'} accessible={!onRowPress} style={cellBox(column)}>
          {column.render ? column.render(row, index) : <TableText value={value} align={column.align} style={slots?.cell} />}
        </View>
      );
    });
    const key = keys[index] as string;
    const selected = selectable && selection.isSelected(key);
    const rowStyle = [
      styles.row,
      sheet.row,
      index < rows.length - 1 && sheet.hairline,
      striped && index % 2 === 1 && sheet.stripe,
      selected && sheet.selected,
      slots?.row,
    ];
    if (selectable)
      return (
        <View role="row" aria-selected={selected} style={rowStyle}>
          <SelectCell
            role="cell"
            checked={selected}
            label={words.table.selectRow.replace('{row}', () => getRowName(row, columns, key))}
            onToggle={() => selection.toggle(key)}
          />
          {onRowPress ? (
            <Touchable
              role="button"
              pressFeel={ROW_FEEL}
              focusRing="inset"
              onPress={() => onRowPress(row, index)}
              style={[styles.pressable, sheet.pressable]}
            >
              {cells}
            </Touchable>
          ) : (
            cells
          )}
        </View>
      );
    return onRowPress ? (
      <Touchable role="row" pressFeel={ROW_FEEL} focusRing="inset" onPress={() => onRowPress(row, index)} style={rowStyle}>
        {cells}
      </Touchable>
    ) : (
      <View role="row" style={rowStyle}>
        {cells}
      </View>
    );
  };

  let shown = 0;
  const body = groups.map(({ group, rows: own }) => (
    <Fragment key={group}>
      {group === null ? null : (
        <View role="row" style={[styles.row, sheet.group, sheet.hairline, slots?.group]}>
          <View role="rowheader" accessible {...spanProps(columns.length + (selectable ? 1 : 0))} style={[styles.group, sheet.cell]}>
            <Text size={TABLE_LOOK.cellSize} weight="semibold" color="textSecondary">
              {group}
            </Text>
          </View>
        </View>
      )}
      {own.map((row) => {
        const key = keys[shown] as string;
        return (
          <SortedRow key={key} id={key} shifts={shifts} onHeight={onRowHeight}>
            {drawRow(row, shown++)}
          </SortedRow>
        );
      })}
    </Fragment>
  ));

  const placeholder = SKELETON_ROWS.map((width, index) => (
    <View key={width} aria-hidden style={[styles.row, sheet.row, index < SKELETON_ROWS.length - 1 && sheet.hairline]}>
      {selectable ? <View style={styles.selectCell} /> : null}
      {columns.map((column) => (
        <View key={column.key} style={cellBox(column)}>
          <Skeleton width={width} height={12} />
        </View>
      ))}
    </View>
  ));

  const empty = (
    <View style={[styles.empty, sheet.empty]}>
      {typeof emptyText === 'string' ? (
        <Text size="sm" color="textSecondary">
          {emptyText}
        </Text>
      ) : (
        emptyText
      )}
    </View>
  );

  const footer =
    rows.length > 0 && columns.some((column) => column.footer !== undefined) ? (
      <View role="row" style={[styles.row, sheet.row, sheet.footer, slots?.footer]}>
        {selectable ? <View role="cell" style={styles.selectCell} /> : null}
        {columns.map((column) => {
          const total = typeof column.footer === 'function' ? column.footer(rows) : column.footer;
          return (
            <View key={column.key} role="cell" accessible={total !== undefined} style={cellBox(column)}>
              {typeof total === 'string' || typeof total === 'number' ? <TableText value={total} align={column.align} strong /> : total}
            </View>
          );
        })}
      </View>
    ) : null;

  const content = (
    <FeelView role="rowgroup" pointerEvents={loading ? 'none' : 'auto'} style={stale}>
      {rows.length > 0 ? body : loading ? placeholder : empty}
      {footer}
    </FeelView>
  );

  const table = (
    <View role="table" aria-busy={loading} style={[getTableWidth(minWidth), sheet.box, slots?.table]}>
      {maxHeight ? (
        <Scroll stickyHeaderIndices={STICKY_HEADER} nestedScrollEnabled style={getMaxHeight(maxHeight)}>
          {header}
          {content}
        </Scroll>
      ) : (
        <>
          {header}
          {content}
        </>
      )}
    </View>
  );

  return (
    <ThemeScope theme={themeProp}>
      <View style={[sheet.root, style]} {...rest}>
        {typeof caption === 'string' ? (
          <Heading level={3} weight="medium" style={slots?.caption}>
            {caption}
          </Heading>
        ) : (
          caption
        )}
        {minWidth ? (
          <Scroll horizontal contentContainerStyle={styles.scrollContent}>
            {table}
          </Scroll>
        ) : (
          table
        )}
      </View>
    </ThemeScope>
  );
};
