import { useControllableState } from '@/core/hooks/useControllableState';
import type { TableProps, TableSelection } from '@/display/table/table.types';
import { getAllChecked, toggleAllKeys, toggleKey } from '@/display/table/table.utils';

/** Which rows are selected, by key, among the `keys` shown. */
export const useTableSelection = (
  keys: readonly string[],
  {
    selectedKeys,
    defaultSelectedKeys = [],
    onSelectedKeysChange,
  }: Pick<TableProps<unknown>, 'selectedKeys' | 'defaultSelectedKeys' | 'onSelectedKeysChange'>
): TableSelection => {
  const [selected, setSelected] = useControllableState<readonly string[]>(selectedKeys, defaultSelectedKeys, (next) =>
    onSelectedKeysChange?.([...next])
  );
  return {
    isSelected: (key) => selected.includes(key),
    all: getAllChecked(selected, keys),
    toggle: (key) => setSelected(toggleKey(selected, key)),
    toggleAll: () => setSelected(toggleAllKeys(selected, keys)),
  };
};
