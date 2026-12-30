import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { formText } from '@/core/utils/form.utils';
import type { ChoiceItem, ChoiceSelectionOptions } from '@/inputs/segmented/segmented.types';
import { findItemIndex, toggleChoice } from '@/inputs/segmented/segmented.utils';

/** The list's selection: one value (`null` for none), or with `type: 'multiple'` an array the user adds to and removes from. */
export const useChoiceSelection = <T>({
  items,
  type,
  value,
  defaultValue,
  onValueChange,
  isEqual = Object.is,
}: ChoiceSelectionOptions<T>) => {
  const { giveFeedback } = useFeedback();
  const multiple = type === 'multiple';
  const [selected, setSelected] = useControllableState<T | null | T[]>(value, defaultValue ?? (multiple ? [] : null));
  const values = multiple ? ((selected ?? []) as T[]) : [];
  const selectedIndex = multiple ? -1 : findItemIndex(items, selected as T | null, isEqual);
  const select = (item: ChoiceItem<T>) => {
    const next = multiple ? toggleChoice(values, item.value, isEqual) : item.value;
    const on = values.some((v) => isEqual(v, item.value));
    const same = selectedIndex >= 0 && items[selectedIndex] === item;
    giveFeedback(multiple ? (on ? 'off' : 'on') : same ? 'stay' : 'select');
    setSelected(next);
    onValueChange?.(next as never, item);
  };
  const isSelected = (item: ChoiceItem<T>, index: number) =>
    multiple ? values.some((v) => isEqual(v, item.value)) : index === selectedIndex;
  const reset = () => {
    const first = defaultValue ?? (multiple ? [] : null);
    if (formText(first) === formText(selected)) return;
    setSelected(first);
    const was = multiple ? (first as T[]) : [];
    // The item the app hears of is the chosen one; of several, the first that changed.
    const item = multiple
      ? items.find((one) => was.some((v) => isEqual(v, one.value)) !== values.some((v) => isEqual(v, one.value)))
      : items[findItemIndex(items, first as T | null, isEqual)];
    if (item) onValueChange?.(first as never, item);
  };
  return {
    form: {
      // One that is disabled isn't sent, as a browser's own.
      value: () => items.filter((item, index) => isSelected(item, index) && !item.disabled).map((item) => formText(item.value) ?? ''),
      onReset: value === undefined ? reset : undefined,
    },
    multiple,
    selectedIndex,
    isSelected,
    select,
  };
};
