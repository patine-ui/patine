import { useCallback, useMemo, useRef, useState } from 'react';

import { announce } from '@/core/a11y/a11y.utils';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';
import { DEFAULT_SEARCH_DEBOUNCE_MS, NO_OPTIONS, SELECT_ROW_TYPE } from '@/inputs/select/select.constants';
import type { SelectListProps, SelectOption, SelectRow } from '@/inputs/select/select.types';
import { buildRows, findOptions, getCreateText, isAtMax, toggleValue, toValueList } from '@/inputs/select/select.utils';
import { useRemoteSearch } from './useRemoteSearch';

/** Search query, visible rows and selection toggling for a SelectList. */
export const useSelectList = <T>(
  props: SelectListProps<T>,
  filterOption: (option: SelectOption<T>, query: string) => boolean,
  isEqual: (a: T, b: T) => boolean
) => {
  const [ownQuery, setQuery] = useState('');
  const query = props.query ?? ownQuery;
  const search = useRemoteSearch({
    query,
    options: props.options ?? NO_OPTIONS,
    loadOptions: props.loadOptions,
    onSearchChange: props.onSearchChange,
    debounce: props.searchDebounce ?? DEFAULT_SEARCH_DEBOUNCE_MS,
  });
  const { options } = search;
  const listRef = useRef<HostRef>(null);
  const values = toValueList(props.multiple, props.value);
  const maxSelected = props.multiple ? props.maxSelected : undefined;
  const atMax = !!props.multiple && isAtMax(values.length, maxSelected);
  // Search results come and go, so the selected options are kept to report them all in a multiple onValueChange.
  const selectedOptions = useRef<SelectOption<T>[]>([]);
  selectedOptions.current = findOptions(values, [...options, ...selectedOptions.current], isEqual);

  const creatable = !!props.onCreate && !atMax;
  const rows = useMemo((): SelectRow<T>[] => {
    if (search.pending || search.failed) return [];
    const text = creatable ? getCreateText(query, options) : null;
    const optionRows = buildRows(options, query, filterOption);
    return text ? [...optionRows, { type: SELECT_ROW_TYPE.create, text }] : optionRows;
  }, [creatable, filterOption, options, query, search.failed, search.pending]);

  const isSelected = useCallback((value: T) => values.some((v) => isEqual(v, value)), [isEqual, values]);

  const latestToggle = useRef<(option: SelectOption<T>) => void>(() => undefined);
  latestToggle.current = (option) => {
    if (!props.multiple) {
      props.onValueChange?.(option.value, option);
      return;
    }
    const next = toggleValue(values, option.value, isEqual, maxSelected);
    // The toggled option may be one just created, not in `options` yet.
    if (next) props.onValueChange?.(next, findOptions(next, [...options, ...selectedOptions.current, option], isEqual));
  };
  // One function for the list's lifetime, so picking an option draws again only the rows it changed.
  const toggle = useCallback((option: SelectOption<T>) => latestToggle.current(option), []);

  // The Retry button goes away once pressed: on the web, the list takes its focus, so Tab goes on from here.
  const retry = (loadingText: string) => {
    if (IS_WEB) listRef.current?.focus();
    announce(loadingText);
    search.retry();
  };

  const { onCreate } = props;
  const create = useCallback(
    (text: string) => {
      const option = onCreate?.(text);
      setQuery('');
      if (!option) return;
      selectedOptions.current = [...selectedOptions.current, option];
      toggle(option);
    },
    [onCreate, toggle]
  );

  return {
    query,
    setQuery,
    rows,
    pending: search.pending,
    failed: search.failed,
    listRef,
    retry,
    atMax,
    isSelected,
    toggle,
    create,
  };
};
