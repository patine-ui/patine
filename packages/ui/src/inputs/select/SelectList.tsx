import { useRef } from 'react';
import type { FlatList } from 'react-native';

import { optionId } from '@/core/a11y/listbox.utils';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { OwnScroll } from '@/core/primitives/OwnScroll';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { VirtualList } from '@/core/primitives/VirtualList';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { CreateRow } from './components/CreateRow';
import { ErrorState } from './components/ErrorState';
import { GroupHeader } from './components/GroupHeader';
import { ListSearch } from './components/ListSearch';
import { LoadingState } from './components/LoadingState';
import { OptionRow } from './components/OptionRow';
import { useListKeys } from './hooks/useListKeys';
import { useListNav } from './hooks/useListNav';
import { useSelectList } from './hooks/useSelectList';
import { useSelectValue } from './hooks/useSelectValue';
import { DEFAULT_SEARCH_PROMPT, NO_OPTIONS, SELECT_ROW_TYPE } from './select.constants';
import { styles, themed } from './select.styles';
import type { SelectListProps, SelectRow } from './select.types';
import {
  defaultFilter,
  getEmptyMessage,
  getListHeight,
  getRowKey,
  isOptionDisabled,
  keepAll,
  rowFeedback,
  shouldShowSearch,
} from './select.utils';

export const SelectList = <T,>(listProps: SelectListProps<T>) => {
  const { giveFeedback } = useFeedback();
  const { props } = useSelectValue<T, SelectListProps<T>>(listProps);
  const {
    options = NO_OPTIONS,
    searchable,
    searchPlaceholder: searchPlaceholderProp,
    filterOption = props.loadOptions || props.onSearchChange ? keepAll : defaultFilter,
    renderOption,
    renderGroupHeader,
    createLabel: createLabelProp,
    emptyText: emptyTextProp,
    searchPrompt = DEFAULT_SEARCH_PROMPT,
    loading = false,
    loadingText: loadingTextProp,
    renderLoading,
    onEndReached,
    showCheckmarks = true,
    isEqual = Object.is,
    listHeight,
    autoFocusSearch,
    style,
    styles: slots,
    theme: themeProp,
    'aria-label': accessibilityLabel,
    testID,
  } = props;
  const words = useLabels();
  const createLabel = createLabelProp ?? words.create;
  const loadingText = loadingTextProp ?? words.loading;
  const emptyText = emptyTextProp ?? words.noResults;
  const searchPlaceholder = searchPlaceholderProp ?? words.search;
  const theme = useTheme(themeProp);
  const { query, setQuery, rows, pending, failed, listRef, retry, atMax, isSelected, toggle, create } = useSelectList(
    props,
    filterOption,
    isEqual
  );
  const showLoader = loading || pending;
  const remote = !!(props.loadOptions || props.onSearchChange);
  const ownSearch = props.query === undefined && shouldShowSearch(searchable, options.length, remote);

  const rowState = (index: number) => {
    const row = rows[index];
    const selected = row?.type === SELECT_ROW_TYPE.option && isSelected(row.option.value);
    return {
      selected,
      disabled: row?.type === SELECT_ROW_TYPE.option && isOptionDisabled(row.option, selected, atMax),
    };
  };
  const { nav, shared } = useListNav();
  const list = useRef<FlatList<SelectRow<T>>>(null);
  const keys = useListKeys(nav, list, {
    count: rows.length,
    query,
    hasField: ownSearch || (shared && props.query !== undefined),
    multiple: !!props.multiple,
    label: accessibilityLabel ?? searchPlaceholder,
    canPick: (index) => rows[index]?.type !== SELECT_ROW_TYPE.header && !rowState(index).disabled,
    isMatch: (index) => {
      const row = rows[index];
      // The app searches: until its answer comes, these are still the last search's results.
      const stale = !!props.onSearchChange && !props.loadOptions && filterOption === keepAll;
      return !stale || (row?.type === SELECT_ROW_TYPE.option && defaultFilter(row.option, query));
    },
    isChosen: (index) => rowState(index).selected,
    keyOf: (index) => rows[index],
    isKey: (index, key) => {
      const row = rows[index];
      const was = key as SelectRow<T>;
      if (row?.type !== SELECT_ROW_TYPE.option || was.type !== SELECT_ROW_TYPE.option) return row?.type === was.type;
      return isEqual(row.option.value, was.option.value);
    },
    pick: (index) => {
      const row = rows[index];
      if (row?.type === SELECT_ROW_TYPE.option) toggle(row.option);
      if (row?.type === SELECT_ROW_TYPE.create) create(row.text);
      giveFeedback(rowFeedback(rowState(index).selected, !!props.multiple));
    },
  });

  const loader = <LoadingState text={loadingText} renderLoading={renderLoading} theme={theme} slots={slots} />;

  const renderRow = ({ item, index }: { item: SelectRow<T>; index: number }) => {
    if (item.type === SELECT_ROW_TYPE.header) {
      return <GroupHeader group={item.group} renderGroupHeader={renderGroupHeader} theme={theme} slots={slots} />;
    }
    const active = index === keys.active;
    const row = { id: optionId(nav.id, index), active, ring: active && keys.ring };
    if (item.type === SELECT_ROW_TYPE.create) {
      return <CreateRow {...row} text={item.text} label={createLabel(item.text)} onCreate={create} theme={theme} slots={slots} />;
    }
    const { selected, disabled } = rowState(index);
    return (
      <OptionRow
        {...row}
        option={item.option}
        selected={selected}
        disabled={disabled}
        multiple={!!props.multiple}
        showCheckmarks={showCheckmarks}
        renderOption={renderOption}
        onToggle={toggle}
        theme={theme}
        slots={slots}
      />
    );
  };

  const rowsView = (
    <VirtualList
      ref={list}
      data={rows}
      nestedScrollEnabled
      {...keys.listProps}
      keyExtractor={getRowKey}
      renderItem={renderRow}
      onEndReached={onEndReached}
      ListFooterComponent={showLoader && rows.length > 0 ? loader : undefined}
      style={[cs.noOutline, getListHeight(listHeight), slots?.list]}
      ListEmptyComponent={
        showLoader ? (
          loader
        ) : failed ? (
          <ErrorState text={words.loadFailed} retryLabel={words.retry} onRetry={() => retry(loadingText)} theme={theme} slots={slots} />
        ) : (
          <View style={[styles.empty, themed(theme).empty, slots?.empty]}>
            <Text color="textSecondary" style={slots?.emptyText}>
              {getEmptyMessage(remote, query, searchPrompt, emptyText)}
            </Text>
          </View>
        )
      }
    />
  );

  return (
    <ThemeScope theme={themeProp}>
      <View ref={listRef} tabIndex={remote && IS_WEB ? -1 : undefined} style={[style, slots?.container]} testID={testID}>
        {ownSearch && (
          <View style={[themed(theme).search, slots?.search]}>
            <ListSearch
              nav={nav}
              value={query}
              onChangeText={setQuery}
              placeholder={searchPlaceholder}
              autoFocus={autoFocusSearch}
              theme={theme}
              style={slots?.searchInput}
            />
          </View>
        )}
        {listHeight === undefined ? rowsView : <OwnScroll>{rowsView}</OwnScroll>}
      </View>
    </ThemeScope>
  );
};
