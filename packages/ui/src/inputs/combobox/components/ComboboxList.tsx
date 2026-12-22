import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { KEEP_FOCUS, optionId } from '@/core/a11y/listbox.utils';
import { IS_WEB } from '@/core/core.constants';
import { Scroll } from '@/core/primitives/Scroll';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/inputs/combobox/combobox.styles';
import type { ComboboxListProps } from '@/inputs/combobox/combobox.types';
import { OptionRow } from '@/inputs/select/components/OptionRow';

/** Select's rows under the text. The caret stays in the field, and arrow keys move the highlight. */
export const ComboboxList = <T,>({ id, label, options, active, isSelected, onPick, emptyText, slots }: ComboboxListProps<T>) => {
  const theme = useTheme();
  const sheet = themed(theme);
  return (
    <View style={[styles.panel, sheet.panel, slots?.list]} {...KEEP_FOCUS}>
      {options.length > 0 ? (
        <Scroll nestedScrollEnabled style={styles.scroll} contentContainerStyle={sheet.rows}>
          <View id={id} role={GRID_ROLE.listbox} aria-label={IS_WEB ? label : undefined}>
            {options.map((option, i) => (
              <OptionRow<T>
                key={optionId(id, i)}
                id={optionId(id, i)}
                active={i === active}
                ring={false}
                option={option}
                selected={isSelected(option)}
                disabled={!!option.disabled}
                multiple={false}
                showCheckmarks
                onToggle={onPick}
                theme={theme}
                slots={{ option: slots?.option, optionLabel: slots?.optionLabel }}
              />
            ))}
          </View>
        </Scroll>
      ) : (
        <Text aria-live="polite" color="textSecondary" style={[styles.empty, sheet.empty, slots?.empty]}>
          {emptyText}
        </Text>
      )}
    </View>
  );
};
