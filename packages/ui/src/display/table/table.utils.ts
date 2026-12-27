import type { StyleProp, ViewStyle } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import { endAlign, startAlign } from '@/core/core.styles';
import type { CheckedState } from '@/core/core.types';
import type { FontRole, LayoutDirection, Theme } from '@/core/theme/theme.types';
import { SORT_ARROW } from './table.constants';
import { styles, themed } from './table.styles';
import type { TableAlign, TableColumn, TableSort } from './table.types';

/** A cell's value: the column's accessor, or the row's field named by the column's key. */
export const getCellValue = <T>(row: T, column: TableColumn<T>) =>
  column.accessor ? column.accessor(row) : (row as Record<string, unknown>)[column.key];

/** Numbers, and anything end-aligned (amounts already formatted as text), draw in the theme's numeric font. */
export const getCellFont = (value: unknown, align: TableAlign | undefined): FontRole =>
  typeof value === 'number' || align === 'end' ? 'numeric' : 'body';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/** Compares two cell values: numbers by size, text the way people sort it ("item 2" before "item 10"), empty ones last. */
export const compareValues = (a: unknown, b: unknown) => {
  const emptyA = a === null || a === undefined || a === '';
  const emptyB = b === null || b === undefined || b === '';
  if (emptyA || emptyB) return Number(emptyA) - Number(emptyB);
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return collator.compare(String(a), String(b));
};

/** The rows in the sort's order; stable, so equal rows keep their order. Empty values stay last either way. */
export const sortRows = <T>(rows: readonly T[], columns: readonly TableColumn<T>[], sort: TableSort | null | undefined): T[] => {
  const column = sort && columns.find((c) => c.key === sort.key);
  if (!sort || !column) return [...rows];
  const sign = sort.direction === 'asc' ? 1 : -1;
  return rows
    .map((row, index) => ({
      row,
      index,
      value: getCellValue(row, column),
    }))
    .sort((x, y) => {
      const emptyX = x.value === null || x.value === undefined || x.value === '';
      const emptyY = y.value === null || y.value === undefined || y.value === '';
      if (emptyX !== emptyY) return emptyX ? 1 : -1;
      return sign * compareValues(x.value, y.value) || x.index - y.index;
    })
    .map(({ row }) => row);
};

/** The sort after pressing a column's header: ascending, then descending, then none; another column starts ascending. */
export const nextSort = (current: TableSort | null | undefined, key: string): TableSort | null => {
  const direction = !current || current.key !== key ? 'asc' : current.direction === 'asc' ? 'desc' : null;
  return (
    direction && {
      key,
      direction,
    }
  );
};

/** The `aria-sort` of a header. */
export const getAriaSort = (sort: TableSort | null | undefined, key: string): 'ascending' | 'descending' | 'none' =>
  sort?.key === key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none';

/** What a phone's screen reader calls the header the table is sorted by; any other header is read as it is. */
export const getSortLabel = <T>(sort: TableSort | null | undefined, column: Pick<TableColumn<T>, 'key' | 'title'>) =>
  sort?.key === column.key ? `${column.title} ${SORT_ARROW[sort.direction]}` : undefined;

/** A column's share of the row: its fixed width, or its flex (1 by default). */
export const getColumnBox = <T>(column: TableColumn<T>): ViewStyle => (column.width ? { width: column.width } : { flex: column.flex ?? 1 });

/** A cell's box, in the header, a row and the footer alike. */
export const cellBox = <T>(column: TableColumn<T>, theme: Theme): StyleProp<ViewStyle> => [
  getColumnBox(column),
  styles.cell,
  themed(theme).cell,
  styles[column.align ?? 'start'],
];

/** The text alignment for a column's align, in the reading direction (the web doesn't flip `textAlign` by itself). */
export const getTextAlign = (align: TableAlign | undefined, dir: LayoutDirection) =>
  align === 'end' ? endAlign[dir] : align === 'center' ? styles.textCenter : startAlign[dir];

/** A row's key: from `keyExtractor`, the row's `id`, or its index. */
export const getRowKey = <T>(row: T, index: number, keyExtractor?: (row: T, index: number) => string) =>
  keyExtractor?.(row, index) ?? String((row as { id?: string | number }).id ?? index);

/** The height the rows scroll within. */
export const getMaxHeight = (maxHeight: number): ViewStyle => ({ maxHeight });

/** The table's box when it scrolls sideways: at least `minWidth`, growing to fill. */
export const getTableWidth = (minWidth: number | undefined): ViewStyle | null =>
  minWidth
    ? {
        minWidth,
        flexGrow: 1,
      }
    : null;

/** The selection with `key` added, or taken out. */
export const toggleKey = (selected: readonly string[], key: string) =>
  selected.includes(key) ? selected.filter((k) => k !== key) : [...selected, key];

/** Whether all, some ('mixed') or none of the rows are selected. */
export const getAllChecked = (selected: readonly string[], keys: readonly string[]): CheckedState => {
  const count = keys.filter((key) => selected.includes(key)).length;
  return count > 0 && (count === keys.length || 'mixed');
};

/** The selection after the header's checkbox: every row, or none of these; rows of other pages stay as they are. */
export const toggleAllKeys = (selected: readonly string[], keys: readonly string[]) => {
  const others = selected.filter((key) => !keys.includes(key));
  return getAllChecked(selected, keys) === true ? others : [...others, ...keys];
};

/** The rows by group, groups in the order `data` first has them, whatever order the rows were sorted in. One nameless group without `groupBy`. */
export const groupRows = <T>(data: readonly T[], rows: readonly T[], groupBy?: (row: T) => string) => {
  if (!groupBy) return [{ group: null, rows: [...rows] }];
  const groups = new Map<string, T[]>(data.map((row) => [groupBy(row), []]));
  for (const row of rows) groups.get(groupBy(row))?.push(row);
  return Array.from(groups, ([group, own]) => ({
    group,
    rows: own,
  }));
};

/** A cell across `count` columns, for a browser's screen reader. A React Native Web prop, missing from React Native's types. */
export const spanProps = (count: number) => (IS_WEB ? { 'aria-colspan': count } : null);

/** What a row's checkbox calls it: its `rowHeader` column's value, else its first column's, or its key. */
export const getRowName = <T>(row: T, columns: readonly TableColumn<T>[], key: string) => {
  const column = columns.find((c) => c.rowHeader) ?? columns[0];
  return String((column && getCellValue(row, column)) ?? key);
};

/** How far above (negative) or below each row was before a sort. Empty when rows came or went: that isn't a sort. */
export const getRowShifts = (before: string[], after: string[], heights: ReadonlyMap<string, number>): ReadonlyMap<string, number> => {
  const tops = (keys: string[]) => {
    let top = 0;
    return new Map(
      keys.map((key) => {
        const place = [key, top] as const;
        top += heights.get(key) ?? 0;
        return place;
      })
    );
  };
  const was = tops(before);
  if (before.length !== after.length || after.some((key) => !was.has(key))) return new Map();
  return new Map([...tops(after)].map(([key, top]) => [key, (was.get(key) ?? top) - top]));
};
