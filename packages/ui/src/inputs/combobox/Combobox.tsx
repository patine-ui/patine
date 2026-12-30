import { comboboxProps } from '@/core/a11y/listbox.utils';
import { FormValue } from '@/core/primitives/FormValue';
import { View } from '@/core/primitives/View';
import { ThemeScope, useLabels, useTheme } from '@/core/theme/ThemeProvider';
import { FieldInput } from '@/inputs/textfield/components/FieldInput';
import { InlinePanel } from '@/overlays/sheet/components/InlinePanel';
import type { ComboboxProps } from './combobox.types';
import { ComboboxList } from './components/ComboboxList';
import { useCombobox } from './hooks/useCombobox';

/**
 * A text field that filters a list as you type, and keeps what you pick from it. The list opens under the field; Enter takes
 * the highlighted row and Escape puts the choice back. For a list without typing, use Select; for free text, TagInput.
 */
export const Combobox = <T,>(props: ComboboxProps<T>) => {
  const {
    options: _options,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    onInputChange: _onInputChange,
    filterOption: _filterOption,
    isEqual: _isEqual,
    emptyText,
    name,
    label,
    style,
    styles: slots,
    theme: themeProp,
    ...rest
  } = props;
  const theme = useTheme(themeProp);
  const words = useLabels();
  const { listId, open, shown, active, isSelected, pick, input, form } = useCombobox(props);

  return (
    <ThemeScope theme={themeProp}>
      <View style={style}>
        <FieldInput
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          // Typing over a choice starts a new search instead of adding to its name.
          selectTextOnFocus
          {...rest}
          {...comboboxProps(open && shown.length > 0, listId, active)}
          {...input}
          label={label}
          submitBehavior="submit"
          styles={slots}
        />
        <FormValue name={name} required={rest.required && !rest.readOnly} disabled={rest.disabled} {...form} />
        <InlinePanel visible={open} typing theme={theme}>
          <ComboboxList
            id={listId}
            label={rest['aria-label'] ?? (typeof label === 'string' ? label : undefined)}
            options={shown}
            active={active}
            isSelected={isSelected}
            onPick={pick}
            emptyText={emptyText ?? words.noResults}
            slots={slots}
          />
        </InlinePanel>
      </View>
    </ThemeScope>
  );
};
