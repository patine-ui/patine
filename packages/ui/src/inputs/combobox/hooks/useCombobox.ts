import { useId, useRef, useState } from 'react';
import type { TextInputProps } from 'react-native';

import { swallowKeyUp } from '@/core/a11y/keyboard.utils';
import { optionElement, showOption } from '@/core/a11y/listbox.utils';
import { IS_WEB } from '@/core/core.constants';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useControllableState } from '@/core/hooks/useControllableState';
import { formText, submitOnEnter } from '@/core/utils/form.utils';
import type { ComboboxProps } from '@/inputs/combobox/combobox.types';
import { matchOptions, stepRow } from '@/inputs/combobox/combobox.utils';
import type { SelectOption } from '@/inputs/select/select.types';
import { defaultFilter } from '@/inputs/select/select.utils';

type EventOf<K extends 'onFocus' | 'onBlur' | 'onKeyPress' | 'onSubmitEditing'> = Parameters<NonNullable<TextInputProps[K]>>[0];

/**
 * The choice, the text over it, the list and its keys. The text is the chosen option's label until the user types; text
 * that isn't picked from the list goes back to that label when the field is left.
 */
export const useCombobox = <T>({
  options,
  value,
  defaultValue = null,
  onValueChange,
  onInputChange,
  filterOption = defaultFilter,
  isEqual = Object.is,
  disabled,
  readOnly,
  onFocus,
  onBlur,
  onKeyPress,
  onSubmitEditing,
  name,
  returnKeyType,
}: ComboboxProps<T>) => {
  const { giveFeedback } = useFeedback();
  const listId = useId();
  const picked = useRef<SelectOption<T> | null>(null);
  const [current, setCurrent, , reset] = useControllableState<T | null>(value, defaultValue, (next) =>
    onValueChange?.(next, next === null ? null : picked.current)
  );
  // null: showing the choice, not typing.
  const [typed, setTyped] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const editable = !disabled && !readOnly;

  const isSelected = (option: SelectOption<T>) => current !== null && isEqual(option.value, current);
  // Options loaded for a new text may leave the chosen one out; its label is still the field's.
  const known = useRef<SelectOption<T> | undefined>(undefined);
  known.current = options.find(isSelected) ?? (known.current && isSelected(known.current) ? known.current : undefined);

  const matches = matchOptions(options, typed, filterOption);
  const visible = open && editable;
  // The panel folds away with the rows it had.
  const shown = useRef(matches);
  if (visible) shown.current = matches;

  const close = () => {
    setOpen(false);
    setTyped(null);
    setActive(-1);
  };
  const show = () => setOpen(true);
  const moveTo = (index: number) => {
    setActive(index);
    if (IS_WEB) showOption(optionElement(listId, index));
  };
  const pick = (option: SelectOption<T>) => {
    picked.current = option;
    if (!isSelected(option)) setCurrent(option.value);
    known.current = option;
    close();
  };

  return {
    listId,
    open: visible,
    shown: shown.current,
    active,
    isSelected,
    pick,
    form: {
      value: () => formText(current),
      onReset:
        reset &&
        (() => {
          picked.current = options.find((option) => defaultValue !== null && isEqual(option.value, defaultValue)) ?? null;
          reset();
          close();
        }),
    },
    input: {
      value: typed ?? known.current?.label ?? '',
      onValueChange: (text: string) => {
        setTyped(text);
        setOpen(true);
        // Enter takes the best match, so typing "lis" and Enter is enough.
        setActive(text.trim() ? stepRow(matchOptions(options, text, filterOption), -1, 1) : -1);
        if (text === '' && current !== null) setCurrent(null);
        onInputChange?.(text);
      },
      onFocus: (e: EventOf<'onFocus'>) => {
        show();
        onFocus?.(e);
      },
      onBlur: (e: EventOf<'onBlur'>) => {
        close();
        onBlur?.(e);
      },
      onSubmitEditing: (e: EventOf<'onSubmitEditing'>) => {
        const option = visible ? matches[active] : undefined;
        if (option && !option.disabled) {
          pick(option);
          giveFeedback('select');
          return;
        }
        submitOnEnter(e, onSubmitEditing, name, returnKeyType);
      },
      onKeyPress: (e: EventOf<'onKeyPress'>) => {
        onKeyPress?.(e);
        const { key, isComposing } = e.nativeEvent as { key: string; isComposing?: boolean };
        if (!IS_WEB || isComposing || !editable) return;
        if (key === 'Escape' && open) {
          close();
          swallowKeyUp();
        }
        if (key === 'ArrowDown' || key === 'ArrowUp') {
          e.preventDefault();
          show();
          moveTo(stepRow(matches, active, key === 'ArrowDown' ? 1 : -1));
        }
      },
      // A press on a field that already has the caret opens a list that was closed. Not as it goes down: a scroll starts so too.
      ...(IS_WEB ? { onClick: show } : { onPress: show }),
    },
  };
};
