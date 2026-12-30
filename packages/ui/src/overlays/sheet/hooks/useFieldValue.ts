import { useControllableState } from '@/core/hooks/useControllableState';
import type { FormEntry } from '@/core/utils/form.utils';
import type { FieldValueProps } from '@/overlays/sheet/sheet.types';

/**
 * A picker field's value: `value` when given, else its own from `defaultValue`. `confirm` is the sheet's `onConfirm`, `clear`
 * the field's ✕; both report through `onValueChange`, `clear` with `null`.
 */
export const useFieldValue = <V>({ value, defaultValue = null, onValueChange }: FieldValueProps<V>) => {
  const [current, setCurrent, , reset] = useControllableState<V | null>(value, defaultValue, onValueChange);
  return {
    value: current,
    confirm: (next: V) => setCurrent(next),
    clear: () => setCurrent(null),
    /** What the PickerField needs for a form on the web: the value as `write` puts it, and what a reset does */
    form: (write: (value: NonNullable<V>) => FormEntry) => ({
      formValue: () => (current == null ? null : write(current)),
      onReset: reset,
    }),
  };
};
