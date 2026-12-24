import type React from 'react';
import type { ScrollViewProps, StyleProp, ViewStyle } from 'react-native';

import type { SharedValue } from 'react-native-reanimated';

import type { ThemableProps, ValueOf } from '@/core/core.types';
import type { SortableLabels } from '@/core/theme/labels.types';
import type { ShadowLevel, Theme } from '@/core/theme/theme.types';
import type { SORT_ACTIVATION } from './sortable.constants';

export type SortActivation = ValueOf<typeof SORT_ACTIVATION>;

/** Where a row sits in the list, from its layout. */
export interface RowLayout {
  y: number;
  height: number;
}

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
  /** 'longPress' lifts a row by holding it (and by a SortableHandle); 'handle' only by a SortableHandle. Default: 'longPress' */
  activation?: SortActivation;
  /** Each row's name for screen readers, e.g. the item's title */
  getItemLabel?: (item: T) => string;
  /** Turn reordering off */
  disabled?: boolean;
  /** Its built-in text, for translation */
  labels?: Partial<SortableLabels>;
  /** A row is lifted */
  onDragStart?: (index: number) => void;
}

export interface SortableHandleProps extends ThemableProps {
  /** Default: 'Drag to reorder' */
  'aria-label'?: string;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface SortableLook {
  /** The lifted row's shadow */
  shadow: ShadowLevel;
  /** How much it grows as it lifts */
  scale: number;
  radius: keyof Theme['radius'];
  /** Its fill while lifted, so rows under it don't show through */
  fill: keyof Theme['colors'];
}

/** What each row reads from the list. */
export interface SortableRowContext {
  theme: Theme;
  active: boolean;
  disabled: boolean;
  /** Lift this row, from a long press or a handle */
  lift: () => void;
  /** The press ended; drop if no drag followed */
  release: () => void;
}

export interface SortableRowProps {
  itemKey: string;
  index: number;
  count: number;
  shift: number;
  active: boolean;
  dragging: boolean;
  grabbed: boolean;
  label?: string;
  labels: SortableLabels;
  activation: SortActivation;
  disabled: boolean;
  theme: Theme;
  onLayout: (key: string, layout: RowLayout) => void;
  /** `offset` is what the drag moves the row by */
  onLift: (index: number, offset: SharedValue<number>) => void;
  onRelease: () => void;
  onMove: (index: number, delta: number) => void;
  onGrab: (key: string | null) => void;
  children: React.ReactNode;
}

export type { SortableLabels } from '@/core/theme/labels.types';
