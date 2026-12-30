import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useControllableState } from '@/core/hooks/useControllableState';
import { usePlatform } from '@/core/theme/ThemeProvider';
import { formText } from '@/core/utils/form.utils';
import { NO_OPTIONS, SELECT_PRESENTATION } from '@/inputs/select/select.constants';
import type { SelectOption, SelectProps, SelectValueProps } from '@/inputs/select/select.types';
import { findOptions, shouldSearchInField, toValueList } from '@/inputs/select/select.utils';
import { useAnchor } from '@/overlays/sheet/hooks/useAnchor';
import { resolveFieldPresentation, shouldCollapseOnPress } from '@/overlays/sheet/sheet.utils';

/** Open state (plus the field's position for a dropdown), the selected options, and the value props the inner SelectList gets. */
export const useSelect = <T>(props: SelectProps<T>, isEqual: (a: T, b: T) => boolean) => {
  const { options = NO_OPTIONS, disabled = false, closeOnSelect = true } = props;
  const [open, setOpen] = useControllableState(props.open, props.defaultOpen ?? false, props.onOpenChange);
  const anchor = useAnchor();
  const [query, setQuery] = useState('');
  const known = useRef<SelectOption<T>[]>([]);
  const presentation = resolveFieldPresentation(props.presentation ?? SELECT_PRESENTATION.auto, usePlatform());
  const dropdown = presentation === SELECT_PRESENTATION.dropdown;
  const searchInField = shouldSearchInField(dropdown, props.searchable, !!props.renderTrigger);

  // Search results can drop a selected option, so its label is remembered from the options it last appeared in, or came with in onValueChange.
  const selected = useMemo(() => {
    const found = findOptions(toValueList(props.multiple, props.value), [...options, ...known.current], isEqual);
    if (found.length > 0) known.current = found;
    return found;
  }, [isEqual, options, props.multiple, props.value]);

  // A dropdown needs the field's position, also when `open` comes from your code.
  // biome-ignore lint/correctness/useExhaustiveDependencies: measures on opening only.
  useEffect(() => {
    if (open && dropdown) anchor.measure();
  }, [open, dropdown]);

  const show = useCallback(() => {
    if (disabled) return;
    if (dropdown) anchor.measure();
    setOpen(true);
  }, [anchor.measure, disabled, dropdown, setOpen]);

  const hide = useCallback(() => {
    setOpen(false);
    setQuery('');
  }, [setOpen]);

  const toggle = shouldCollapseOnPress(presentation, open) ? hide : show;

  const valueProps: SelectValueProps<T> = props.multiple
    ? {
        multiple: true,
        value: props.value,
        onValueChange: (values, chosen) => {
          known.current = chosen;
          props.onValueChange?.(values, chosen);
        },
        maxSelected: props.maxSelected,
      }
    : {
        multiple: false,
        value: props.value,
        onValueChange: (value, option) => {
          known.current = [option];
          props.onValueChange?.(value, option);
          if (closeOnSelect) hide();
        },
      };

  const removeOption = (option: SelectOption<T>) => {
    if (!props.multiple) return;
    props.onValueChange?.(
      (props.value ?? []).filter((v) => !isEqual(v, option.value)),
      selected.filter((s) => !isEqual(s.value, option.value))
    );
  };

  // Typing in the field, the search is ours, so clear it here as the list clears its own.
  const onCreate =
    props.onCreate &&
    ((text: string) => {
      setQuery('');
      return props.onCreate?.(text);
    });

  const clear = () => {
    if (props.multiple) props.onValueChange?.([], []);
    else props.onValueChange?.(null, null);
  };

  const form = {
    // From the props' value, so an option that isn't loaded counts too.
    value: () => {
      const values = toValueList(props.multiple, props.value).map((value) => formText(value) ?? '');
      return props.multiple ? values : (values[0] ?? null);
    },
    /** With its form, when uncontrolled: back to `defaultValue` */
    onReset: () => {
      if (formText(props.value) === formText(props.defaultValue)) return;
      const first = toValueList(props.multiple, props.defaultValue);
      const found = findOptions(first, [...options, ...known.current], isEqual);
      if (props.multiple) props.onValueChange?.(first, found);
      else props.onValueChange?.((first[0] ?? null) as T | null, found[0] ?? null);
    },
  };

  return {
    form,
    open,
    presentation,
    searchInField,
    query,
    setQuery,
    anchor,
    show,
    hide,
    toggle,
    selected,
    valueProps,
    removeOption,
    clear,
    onCreate,
  };
};
