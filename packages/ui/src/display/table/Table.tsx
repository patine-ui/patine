import { Fragment, useId } from 'react';

import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useSpringTo } from '@/core/animation/hooks/useSpringTo';
import { IS_WEB } from '@/core/core.constants';
import { useControllableState } from '@/core/hooks/useControllableState';
import { Scroll } from '@/core/primitives/Scroll';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { Heading } from '@/foundations/text/Heading';
import { SortedRow } from './components/SortedRow';
import { TableFooter } from './components/TableFooter';
import { TableHeader } from './components/TableHeader';
import { TablePlaceholder } from './components/TablePlaceholder';
import { TableRow } from './components/TableRow';
import { useRowShifts } from './hooks/useRowShifts';
import { useTableSelection } from './hooks/useTableSelection';
import { STALE_OPACITY, STICKY_HEADER, TABLE_LOOK } from './table.constants';
import { styles, themed } from './table.styles';
import type { TableProps, TableSort } from './table.types';
import { getMaxHeight, getRowKey, getRowName, getTableWidth, groupRows, sortRows, spanProps } from './table.utils';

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
  const captionId = useId();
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

  const header = (
    <TableHeader
      columns={columns}
      sort={sort}
      onSort={setSort}
      selection={selectable ? selection : undefined}
      empty={rows.length === 0}
      pinned={!!maxHeight}
      theme={theme}
      slots={slots}
    />
  );

  const drawRow = (row: T, index: number) => {
    const key = keys[index] as string;
    return (
      <TableRow
        row={row}
        index={index}
        columns={columns}
        selected={selectable ? selection.isSelected(key) : undefined}
        name={getRowName(row, columns, key)}
        onToggle={() => selection.toggle(key)}
        onPress={onRowPress}
        last={index === rows.length - 1}
        striped={striped && index % 2 === 1}
        theme={theme}
        slots={slots}
      />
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

  const content = (
    <FeelView role="rowgroup" pointerEvents={loading ? 'none' : 'auto'} style={stale}>
      {rows.length > 0 ? body : loading ? <TablePlaceholder columns={columns} selectable={selectable} theme={theme} /> : empty}
      {rows.length > 0 ? <TableFooter columns={columns} rows={rows} selectable={selectable} theme={theme} slots={slots} /> : null}
    </FeelView>
  );

  const table = (
    <View
      role="table"
      aria-labelledby={IS_WEB && caption ? captionId : undefined}
      aria-busy={loading}
      style={[getTableWidth(minWidth), sheet.box, slots?.table]}
    >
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
          <Heading id={IS_WEB ? captionId : undefined} level={3} weight="medium" style={slots?.caption}>
            {caption}
          </Heading>
        ) : IS_WEB && caption ? (
          <View id={captionId} style={styles.contents}>
            {caption}
          </View>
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
