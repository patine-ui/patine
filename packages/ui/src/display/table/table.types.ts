import type React from 'react';
import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

import type { CheckedState, SlotStyles, ThemableProps } from '@/core/core.types';
import type { Theme } from '@/core/theme/theme.types';

/** Logical, so a column keeps its side of the reading direction in right-to-left layouts. */
export type TableAlign = 'start' | 'center' | 'end';
export type SortDirection = 'asc' | 'desc';

export interface TableSort {
  /** The column's `key` */
  key: string;
  direction: SortDirection;
}

export interface TableColumn<T> {
  /** Unique; also the row field shown and sorted on, unless `accessor` says otherwise */
  key: string;
  title: string;
  /** Default: 'start'. Put numbers at the 'end' */
  align?: TableAlign;
  /** A fixed width in points. Default: a share of the free width (`flex`) */
  width?: number;
  /** The column's share of the free width. Default: 1 */
  flex?: number;
  /** The value to show and sort by. Default: `row[key]` */
  accessor?: (row: T) => string | number | null | undefined;
  /** Draws the cell: a badge, an avatar, a button. Default: the value as text */
  render?: (row: T, index: number) => React.ReactNode;
  /** Its cells name their rows for a screen reader: the order's number, the plan's feature. Also what a row's checkbox is called. Default: false */
  rowHeader?: boolean;
  /** The header sorts by this column when pressed. Default: false */
  sortable?: boolean;
  /** Under the column, in a last row: a total, a count, or a function of the rows shown */
  footer?: React.ReactNode | ((rows: readonly T[]) => React.ReactNode);
}

export type TableSlot = 'table' | 'header' | 'headerCell' | 'row' | 'group' | 'cell' | 'caption' | 'footer';

export interface TableProps<T> extends Omit<ViewProps, 'children'>, ThemableProps {
  columns: ReadonlyArray<TableColumn<T>>;
  data: ReadonlyArray<T>;
  /** Each row's key. Default: `row.id`, else the index */
  keyExtractor?: (row: T, index: number) => string;
  /** The group a row belongs to. Each group gets a heading across the table, in the order they first come in `data`; sorting stays inside them */
  groupBy?: (row: T) => string;
  /** Makes each row pressable, with hover and a focus ring */
  onRowPress?: (row: T, index: number) => void;
  /** A title for the table, read first by screen readers */
  caption?: React.ReactNode;
  /** Tints every other row. Default: false */
  striped?: boolean;
  /** The sort, controlled. null is unsorted */
  sort?: TableSort | null;
  /** The sort when uncontrolled. Default: none */
  defaultSort?: TableSort | null;
  /** Called when the user presses a sortable header: ascending, then descending, then unsorted */
  onSortChange?: (sort: TableSort | null) => void;
  /** Leave `data` in the order given, for sorting on a server. Default: false */
  manualSort?: boolean;
  /** A checkbox on each row, and one in the header for all of them. Rows need an `id` or a `keyExtractor`. Default: false */
  selectable?: boolean;
  /** The keys of the selected rows, controlled */
  selectedKeys?: readonly string[];
  /** The selected rows when uncontrolled. Default: none */
  defaultSelectedKeys?: readonly string[];
  /** Called when the user selects or clears rows. Keys of rows outside `data`, such as another page's, are kept */
  onSelectedKeysChange?: (keys: string[]) => void;
  /** Placeholder rows while there's no data yet; with data, it stays in place, dimmed, until the new rows come. Default: false */
  loading?: boolean;
  /** Past this height the rows scroll and the header stays */
  maxHeight?: number;
  /** Shown when there are no rows. Default: 'No results.' */
  emptyText?: React.ReactNode;
  /** Below this width the table scrolls sideways instead of squeezing its columns */
  minWidth?: number;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<TableSlot>;
}

/** What `useTableSelection` hands the table. Named so the build can emit the hook returning it. */
export interface TableSelection {
  isSelected: (key: string) => boolean;
  /** The header's checkbox: 'mixed' when only some of the rows are selected */
  all: CheckedState;
  toggle: (key: string) => void;
  toggleAll: () => void;
}

export interface TableLook {
  headerHeight: number;
  rowHeight: number;
  groupHeight: number;
  headerFill: keyof Theme['colors'];
  cellSize: 'sm' | 'md';
  radius: keyof Theme['radius'];
}
