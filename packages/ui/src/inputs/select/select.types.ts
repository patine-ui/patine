import type React from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

import type { SlotStyles, ThemableProps, Theme } from '@/core';
import type { DistributiveOmit, NoInferValue, SearchInputProps, TriggeredOpenProps, ValueOf } from '@/core/core.types';
import type { ChevronInfo, FieldError, FieldStatusProps, PickerFieldSlot, SheetChromeProps } from '@/overlays/sheet';
import type { FieldTriggerProps } from '@/overlays/sheet/sheet.types';
import type { SELECT_PRESENTATION, SELECT_ROW_TYPE, SINGLE_INDICATOR } from './select.constants';

export interface SelectOption<T> {
  label: string;
  value: T;
  description?: string;
  disabled?: boolean;
  /** Leading element: icon, avatar, flag... */
  icon?: React.ReactNode;
  /** Options sharing a group are rendered under a section header */
  group?: string;
  /** Extra search terms */
  keywords?: string[];
}

/** A sheet presentation, or a dropdown under the field. */
export type SelectPresentation = ValueOf<typeof SELECT_PRESENTATION>;

export type SelectSlot =
  | 'container'
  | 'search'
  | 'searchInput'
  | 'list'
  | 'groupHeader'
  | 'groupHeaderText'
  | 'option'
  | 'selectedOption'
  | 'optionLabel'
  | 'selectedOptionLabel'
  | 'optionDescription'
  | 'check'
  | 'empty'
  | 'emptyText'
  | 'loading'
  | 'loadingText'
  | 'createOption'
  | 'createOptionLabel';

export interface SelectRenderOptionInfo<T> {
  option: SelectOption<T>;
  selected: boolean;
  disabled: boolean;
  theme: Theme;
}

/**
 * One value, or with `multiple` an array. Controlled with `value` (`null` for none), or uncontrolled from `defaultValue`.
 * `onValueChange` fires when the user picks, never when `value` changes from your code. `Empty` is what a single value can be
 * reported as besides a value: `null` for Select, whose clear button empties it; nothing for SelectList.
 */
export type SelectValueProps<T, Empty = never> =
  | {
      /** Pick several options. Default: false */
      multiple?: false;
      /** The selected option's value, or `null` for none. Leave it out to let the select keep its own */
      value?: T | null;
      /** The value selected at first when `value` is left out. Default: none */
      defaultValue?: T | null;
      /** Called with the picked value and its option; on Select, with `null` and `null` when the user clears it */
      onValueChange?: (value: NoInferValue<T> | Empty, option: SelectOption<T> | Empty) => void;
    }
  | {
      multiple: true;
      /** The selected values. Leave it out to let the select keep its own */
      value?: T[];
      /** The values selected at first when `value` is left out. Default: [] */
      defaultValue?: T[];
      /** Called with every selected value and their options */
      onValueChange?: (value: NoInferValue<T>[], options: SelectOption<T>[]) => void;
      /** The most options that can be selected. Default: no limit */
      maxSelected?: number;
    };

export type SelectListBaseProps<T> = ThemableProps & {
  /** The options; with `loadOptions`, the ones shown before the user types. Default: [] */
  options?: ReadonlyArray<SelectOption<T>>;
  /** Show a search field. Default: true when there are more than 8 options */
  searchable?: boolean;
  /** Default: 'Search' */
  searchPlaceholder?: string;
  /** Controlled search query, for filtering from your own input. Hides the built-in search field */
  query?: string;
  /** Custom filter. Default: case/diacritics-insensitive match on label, description and keywords; with `loadOptions` or `onSearchChange`, none (the server filters) */
  filterOption?: (option: SelectOption<T>, query: string) => boolean;
  /** Loads the options for what the user typed, e.g. from a server. The list shows the loader from the keystroke until they arrive, and ignores answers to older queries. A rejection shows an error with a Try again button. An empty query shows `options` */
  loadOptions?: (query: string) => Promise<ReadonlyArray<SelectOption<T>>>;
  /** Called once the user pauses typing, to search yourself (set `loading` and `options`). Shows the search field even before any options arrive */
  onSearchChange?: (query: string) => void;
  /** ms to wait after the last keystroke before `loadOptions` / `onSearchChange`. Default: 300 */
  searchDebounce?: number;
  /**
   * Offers what the user typed as a new option, in a last row, when no option's label matches it. Return the new option to select it,
   * and add it to `options` so it stays in the list
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: a handler that only adds the option, without selecting it, returns nothing.
  onCreate?: (text: string) => SelectOption<T> | void;
  /** The create row's text. Default: (text) => `Add "${text}"` */
  createLabel?: (text: string) => string;
  /** Called when the user scrolls near the end of the list, to load more options */
  onEndReached?: () => void;
  /** Show a loader: in place of the list while there are no options, under them otherwise */
  loading?: boolean;
  /** Shown in place of the list before the user types, while a searched list (`loadOptions` / `onSearchChange`) has no options. Default: 'Type to search' */
  searchPrompt?: string;
  /** Default: 'Loading…' */
  loadingText?: string;
  /** Custom loader, in place of the spinner and `loadingText` */
  renderLoading?: (theme: Theme) => React.ReactNode;
  /** Draws an option's row content yourself; the row keeps its press handling, selection state and accessibility */
  renderOption?: (info: SelectRenderOptionInfo<T>) => React.ReactNode;
  /** Draws a group's section header yourself */
  renderGroupHeader?: (group: string, theme: Theme) => React.ReactNode;
  /** Shown when no option matches the search. Default: 'No results' */
  emptyText?: string;
  /** Show check marks on selected rows. Default: true */
  showCheckmarks?: boolean;
  /** Compares values, for object values. Default: `Object.is` */
  isEqual?: (a: T, b: T) => boolean;
  /** Height of the list area. Default: grows with content */
  listHeight?: number;
  /** Focuses the search field when the list opens. Default: false */
  autoFocusSearch?: boolean;
  /** The list's name for screen readers, on the web. Default: `searchPlaceholder` */
  'aria-label'?: string;
  /** The list's outer view */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<SelectSlot>;
  testID?: string;
};

export type SelectListProps<T> = SelectListBaseProps<T> & SelectValueProps<T>;

export type SelectTriggerSlot = PickerFieldSlot | 'chip' | 'chipText';

export type SelectChevronInfo = ChevronInfo;

export interface SelectTriggerInfo<T> {
  open: () => void;
  selected: SelectOption<T>[];
  disabled: boolean;
  /** The field's `error`, to show your trigger as invalid */
  error?: FieldError;
}

/** Server search props don't apply: the picker's list is built in. */
type ServerSearchProp =
  | 'options'
  | 'loadOptions'
  | 'onSearchChange'
  | 'searchDebounce'
  | 'onEndReached'
  | 'loading'
  | 'loadingText'
  | 'searchPrompt'
  | 'renderLoading'
  | 'isEqual';

/** A Select over a list built into the library, such as countries or languages. */
export type BuiltInSelectProps<T> = DistributiveOmit<SelectProps<T>, ServerSearchProp>;

export type SelectProps<T> = Omit<SelectListBaseProps<T>, 'style' | 'styles' | 'query' | 'aria-label'> &
  SelectValueProps<T, null> &
  FieldStatusProps &
  TriggeredOpenProps & {
    /** Shown in the field while nothing is selected. Default: 'Select…' */
    placeholder?: string;
    /** Label rendered above the field */
    label?: string;
    /** Dims the field and keeps it from opening. Default: false */
    disabled?: boolean;
    /** Show a clear (✕) button when something is selected; it calls `onValueChange` with `null` (single) or `[]` (multiple). Default: false */
    clearable?: boolean;
    /** Show selected values as chips in multiple mode. Default: true */
    chips?: boolean;
    /** Single mode: close the sheet on select. Default: true */
    closeOnSelect?: boolean;
    /** Custom chevron icon; it still rotates as the field opens and closes */
    renderChevron?: (info: SelectChevronInfo) => React.ReactNode;
    /** Custom trigger: render anything and call `open()` */
    renderTrigger?: (info: SelectTriggerInfo<T>) => React.ReactNode;
    /** Sheet title. Default: `label` */
    sheetTitle?: string;
    /** Bottom sheet, centered modal, or a dropdown under the field. Default: 'auto' (dropdown on the web, bottom sheet on native). As a dropdown, `searchable` (default: true) lets the user type in the field itself, or in a search field atop the list with `renderTrigger` */
    presentation?: SelectPresentation;
    /** Props for the sheet the list opens in, such as `confirmLabel` or `sheetProps` */
    sheet?: Partial<Omit<SheetChromeProps, 'open' | 'onOpenChange' | 'theme' | 'presentation'>>;
    /** The outer view, for layout */
    style?: StyleProp<ViewStyle>;
    /** Per-part style overrides, for the field and the list */
    styles?: SlotStyles<SelectSlot | SelectTriggerSlot>;
  };

export type SelectRow<T> =
  | { type: typeof SELECT_ROW_TYPE.header; group: string }
  | { type: typeof SELECT_ROW_TYPE.option; option: SelectOption<T> }
  | { type: typeof SELECT_ROW_TYPE.create; text: string };

export interface GroupHeaderProps {
  group: string;
  renderGroupHeader?: SelectListBaseProps<unknown>['renderGroupHeader'];
  theme: Theme;
  slots?: SlotStyles<SelectSlot>;
}

/** Which row of an open list the keys are on, shared by the list and its search field. */
export interface ListNav {
  /** The list's `id` on the page, and the start of its rows' */
  id: string;
  /** The highlighted row, -1 for none yet, or null when the list is empty */
  active: number | null;
  publish: (active: number | null) => void;
  subscribe: (listener: () => void) => () => void;
  /** Handles a key; true when it did something */
  onKey: (key: string) => boolean;
  /** The search field lost focus */
  onLeave: () => void;
}

export interface ListKeysOptions {
  count: number;
  query: string;
  /** Whether a search field drives the list */
  hasField: boolean;
  multiple: boolean;
  label: string;
  canPick: (index: number) => boolean;
  /** Whether typing may highlight the row by itself */
  isMatch: (index: number) => boolean;
  isChosen: (index: number) => boolean;
  /** What a row stands for, whatever its index */
  keyOf: (index: number) => unknown;
  isKey: (index: number, key: unknown) => boolean;
  pick: (index: number) => void;
}

/** What a row needs from the list's keys, on the web. */
export interface ListRowProps {
  id?: string;
  /** The arrow keys are on it */
  active: boolean;
  /** Draw the focus ring on it: the list has focus, from the keyboard */
  ring: boolean;
}

export interface OptionRowProps<T> extends ListRowProps {
  option: SelectOption<T>;
  selected: boolean;
  disabled: boolean;
  multiple: boolean;
  showCheckmarks: boolean;
  renderOption?: (info: SelectRenderOptionInfo<T>) => React.ReactNode;
  onToggle: (option: SelectOption<T>) => void;
  theme: Theme;
  slots?: SlotStyles<SelectSlot>;
}

export interface CreateRowProps extends ListRowProps {
  text: string;
  label: string;
  onCreate: (text: string) => void;
  theme: Theme;
  slots?: SlotStyles<SelectSlot>;
}

export interface LoadingStateProps {
  text: string;
  renderLoading?: (theme: Theme) => React.ReactNode;
  theme: Theme;
  slots?: SlotStyles<SelectSlot>;
}

export interface ErrorStateProps {
  text: string;
  retryLabel: string;
  onRetry: () => void;
  theme: Theme;
  slots?: SlotStyles<SelectSlot>;
}

export interface SelectDesign {
  singleIndicator: ValueOf<typeof SINGLE_INDICATOR>;
  /** Rows as rounded blocks inset from the edges, or edge to edge */
  insetRows: boolean;
  /** Tint the chosen rows, on top of their check */
  tintSelected: boolean;
  rowHeight: number;
  checkbox: { size: number; radius: number; offColor: keyof Theme['colors'] };
}

export interface CheckProps {
  selected: boolean;
  multiple: boolean;
  radio: boolean;
  theme: Theme;
  style?: StyleProp<TextStyle>;
}

export type SelectTriggerProps<T> = Omit<FieldTriggerProps, 'displayValue' | 'icon' | 'children' | 'slots'> & {
  selected: SelectOption<T>[];
  multiple: boolean;
  chips: boolean;
  onRemove: (option: SelectOption<T>) => void;
  slots?: SlotStyles<SelectSlot | SelectTriggerSlot>;
};

export type ListSearchProps = Omit<SearchInputProps, 'inputProps'> & { nav: ListNav };

export interface SelectSearchFieldProps {
  nav: ListNav;
  query: string;
  onChangeQuery: (query: string) => void;
  placeholder: string;
  renderChevron?: (info: SelectChevronInfo) => React.ReactNode;
  theme: Theme;
  slots?: SlotStyles<SelectSlot | SelectTriggerSlot>;
}
