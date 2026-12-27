import type React from 'react';
import type { ScrollViewProps, StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { DragGesture } from '@/core/animation/animation.types';
import type { Carry } from '@/core/animation/carry.types';
import type { ThemableProps, ValueOf } from '@/core/core.types';
import type { SortableLabels } from '@/core/theme/labels.types';
import type { Theme } from '@/core/theme/theme.types';
import type { SORT_ACTIVATION, SORT_VARIANT } from './sortable.constants';

export type SortActivation = ValueOf<typeof SORT_ACTIVATION>;

export type SortVariant = ValueOf<typeof SORT_VARIANT>;

export interface SortableRenderInfo<T> {
  item: T;
  index: number;
  /** This row is lifted and following the finger */
  isActive: boolean;
}

export interface SortableListProps<T> extends ThemableProps, Omit<ScrollViewProps, 'children'> {
  /** The items in their current order */
  data: readonly T[];
  /** A stable key for each item */
  keyExtractor: (item: T, index: number) => string;
  renderItem: (info: SortableRenderInfo<T>) => React.ReactNode;
  /** The new order, after a drag, a key or a screen-reader action. Set `data` to it */
  onReorder: (data: T[], move: { from: number; to: number }) => void;
  /** 'outline' draws a frame, dividers and a ground under the mouse; 'plain' none of them, for rows that are cards already. Default: 'outline' */
  variant?: SortVariant;
  /** 'longPress' takes a row anywhere: a mouse drags it, a finger holds it first. 'handle' only by a SortableHandle. Default: 'longPress' */
  activation?: SortActivation;
  /** False for a row that stays: it has no grip and can't be moved, though it still makes way. Default: every row moves */
  canDrag?: (item: T) => boolean;
  /** Each row's name for screen readers, e.g. the item's title */
  getItemLabel?: (item: T) => string;
  /** Every row stays */
  disabled?: boolean;
  /** Its built-in text, for translation */
  labels?: Partial<SortableLabels>;
  /** A row is lifted by hand */
  onDragStart?: (index: number) => void;
}

export interface SortableHandleProps extends ThemableProps {
  /** Default: 'Drag to reorder' */
  'aria-label'?: string;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** What each row reads from the list. */
export interface SortableRowContext {
  theme: Theme;
  /** It can be moved */
  free: boolean;
  hover: SharedValue<number>;
  held: SharedValue<number>;
  gripGesture: DragGesture;
  /** The keyboard holds it, and it can go that way */
  up: boolean;
  down: boolean;
}

/** What the rows ask of the list when a key, or a screen reader, moves one. */
export interface RowKeyboard {
  move: (from: number, to: number) => void;
  /** Puts down the row that is held */
  put: () => void;
  /** Whether the key meant something */
  press: (key: string, id: string, index: number) => boolean;
  focus: (index: number) => void;
  join: (id: string, node: () => { focus?: () => void } | null) => () => void;
}

export interface SortableRowProps {
  id: string;
  index: number;
  count: number;
  carry: Carry;
  free: boolean;
  active: boolean;
  grabbed: boolean;
  outline: boolean;
  label?: string;
  labels: SortableLabels;
  /** All of it can be taken, not only its grip */
  whole: boolean;
  theme: Theme;
  keyboard: RowKeyboard;
  children: React.ReactNode;
}

export type { SortableLabels } from '@/core/theme/labels.types';
