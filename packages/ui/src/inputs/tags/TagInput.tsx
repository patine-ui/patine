import { comboboxProps } from '@/core/a11y/listbox.utils';
import { FormValue } from '@/core/primitives/FormValue';
import { View } from '@/core/primitives/View';
import { ThemeScope, useTheme } from '@/core/theme/ThemeProvider';
import { FieldInput } from '@/inputs/textfield/components/FieldInput';
import { InlinePanel } from '@/overlays/sheet/components/InlinePanel';
import { SuggestionList } from './components/SuggestionList';
import { TagChip } from './components/TagChip';
import { TagRow } from './components/TagRow';
import { useDrawnTags } from './hooks/useDrawnTags';
import { useTagInput } from './hooks/useTagInput';
import { styles } from './tags.styles';
import type { TagInputProps } from './tags.types';
import { getInputName } from './tags.utils';

/**
 * Short texts typed one after another, each kept as a tag: Enter, a comma, leaving the field or pasting a list adds them, and
 * Backspace or a tag's ✕ removes them. Each tag is a Pill. Has TextField's label, helper text, error and states; other `TextInput` props pass through.
 */
export const TagInput = (props: TagInputProps) => {
  const {
    value: _value,
    defaultValue: _defaultValue,
    separators: _separators,
    max: _max,
    validate: _validate,
    addOnBlur: _addOnBlur,
    suggestions,
    wrap = true,
    labels: _labels,
    label,
    placeholder,
    error,
    style,
    styles: slots,
    theme: themeProp,
    name,
    ...rest
  } = props;
  const theme = useTheme(themeProp);
  const field = useTagInput(props);
  const { labels, tags, open, active, editable, listId } = field;
  const { drawn, drop } = useDrawnTags(tags);
  const chips = drawn.map((item) => {
    const { tag } = item;
    const i = tags.indexOf(tag);
    return (
      <TagChip
        key={tag}
        {...item}
        onGone={() => drop(tag)}
        removeLabel={labels.remove.replace('{tag}', () => tag)}
        onRemove={editable ? () => field.remove(i) : undefined}
        onKeyDown={field.onTagKeyDown(i)}
        buttonRef={field.buttonRef(tag)}
        slots={slots}
      />
    );
  });

  return (
    <ThemeScope theme={themeProp}>
      <View style={style}>
        <FieldInput
          autoCapitalize="none"
          {...rest}
          {...getInputName(rest['aria-label'], label, placeholder)}
          {...(suggestions ? comboboxProps(open, listId, active) : null)}
          {...field.input}
          label={label}
          error={error ?? field.message}
          value={field.text}
          placeholder={tags.length > 0 ? undefined : placeholder}
          submitBehavior="submit"
          startIcon={drawn.length === 0 ? undefined : wrap ? chips : <TagRow>{chips}</TagRow>}
          styles={{
            label: slots?.label,
            helperText: slots?.helperText,
            field: [wrap && drawn.length > 0 && styles.wrap, styles.field, slots?.field],
            input: [editable || tags.length === 0 ? styles.input : styles.inputIdle, slots?.input],
          }}
        />
        <FormValue name={name} value={tags} required={rest.required && !rest.readOnly} disabled={rest.disabled} onReset={field.reset} />
        {suggestions ? (
          <InlinePanel visible={open} typing theme={theme}>
            <SuggestionList id={listId} label={labels.suggestions} items={field.shown} active={active} onPick={field.pick} slots={slots} />
          </InlinePanel>
        ) : null}
      </View>
    </ThemeScope>
  );
};
