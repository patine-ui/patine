import type { KeyDownEvent, Role } from 'react-native';

import { IS_WEB } from '@/core/core.constants';
import type { FocusGrid, GridCellEntry, Rect, WebElement } from '@/core/core.types';
import { GRID_RANK, KEY } from './a11y.constants';
import { focusedElement, inDocumentOrder, nextFocusIndex } from './keyboard.utils';

/** The ARIA grid roles, on the web only: a phone's screen reader goes through the cells as buttons. React Native has no type for `gridcell` and `listbox`. */
export const GRID_ROLE = {
  grid: IS_WEB ? 'grid' : undefined,
  row: IS_WEB ? 'row' : undefined,
  cell: IS_WEB ? ('gridcell' as Role) : 'button',
  listbox: IS_WEB ? ('listbox' as Role) : undefined,
  option: IS_WEB ? 'option' : 'button',
} as const;

/**
 * Where a key moves focus among a grid's cells, drawn at `rects`: arrows to the nearest cell that way, wrapping to the next
 * row, Home and End to the ends of the row. In a single column Home and End go to its ends, and left and right leave it.
 */
export const nextCellIndex = (key: string, current: number, rects: readonly Rect[], rtl: boolean) => {
  const from = rects[current];
  if (!from) return -1;
  const column = rects.every((r) => r.left < from.right && r.right > from.left);
  if (column && (key === KEY.left || key === KEY.right)) return -1;
  if (column || (key !== KEY.home && key !== KEY.end)) return nextFocusIndex(key, current, rects, rtl);
  const middle = (from.top + from.bottom) / 2;
  const inRow = (r: Rect) => r.top < middle && r.bottom > middle;
  return key === KEY.home ? rects.findIndex(inRow) : rects.map(inRow).lastIndexOf(true);
};

const elementOf = (cell: GridCellEntry) => cell.ref.current as unknown as WebElement | null;

const hasFocus = (cell: GridCellEntry) => !!cell.ref.current && elementOf(cell) === focusedElement();

/**
 * Which of a grid's cells Tab stops at, outside React's state: each cell listens for itself, so moving focus draws the cell
 * it leaves and the one it reaches, never the whole grid.
 */
export const createFocusGrid = (): FocusGrid => {
  const cells = new Set<GridCellEntry>();
  const listeners = new Set<() => void>();
  let stop: GridCellEntry | undefined;
  let visited: GridCellEntry | undefined;
  let queued = false;

  const setStop = (next: GridCellEntry | undefined) => {
    if (next === stop) return;
    stop = next;
    for (const listener of listeners) listener();
  };

  // The cell focus was last on, else the chosen one, else today, else the first.
  const resolve = () => {
    queued = false;
    const open = [...cells].filter((cell) => !cell.disabled && cell.rank !== GRID_RANK.outside);
    const top = Math.max(...open.map((cell) => cell.rank));
    setStop((visited?.disabled ? undefined : visited) ?? inDocumentOrder(open.filter((cell) => cell.rank === top))[0]);
  };

  // Once per batch: cells arrive and change by the dozen, before the browser paints.
  const schedule = () => {
    if (queued) return;
    queued = true;
    void Promise.resolve().then(resolve);
  };

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    isStop: (cell) => cell === stop,
    update: (cell) => {
      cells.add(cell);
      const moved = cell === visited || cell.rank === GRID_RANK.selected;
      if (visited && moved && !hasFocus(visited)) visited = undefined;
      schedule();
    },
    remove: (cell) => {
      cells.delete(cell);
      if (cell === visited) visited = undefined;
      schedule();
    },
    onCellFocus: (cell) => {
      visited = cell;
      setStop(cell);
    },
    focusedValue: () => [...cells].find(hasFocus)?.value,
    focus: (value) => {
      const active = focusedElement() as WebElement | null;
      const next = [...cells].find((cell) => cell.value === value && cell.rank !== GRID_RANK.outside);
      if (!next || (active && active.tagName !== 'BODY' && ![...cells].some(hasFocus))) return false;
      next.ref.current?.focus();
      return true;
    },
    onKeyDown: (e: KeyDownEvent) => {
      const { key, altKey, ctrlKey, metaKey } = e.nativeEvent;
      const root = e.currentTarget as unknown as WebElement;
      if (altKey || ctrlKey || metaKey) return;
      const open = inDocumentOrder([...cells].filter((cell) => !cell.disabled));
      const rtl = root.ownerDocument.defaultView?.getComputedStyle(root).direction === 'rtl';
      const rects = open.flatMap((cell) => elementOf(cell)?.getBoundingClientRect() ?? []);
      const next = open[nextCellIndex(key, open.findIndex(hasFocus), rects, rtl)];
      if (!next) return;
      e.preventDefault();
      e.stopPropagation();
      next.ref.current?.focus();
    },
  };
};
