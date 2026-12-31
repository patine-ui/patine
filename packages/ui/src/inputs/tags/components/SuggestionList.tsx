import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { KEEP_FOCUS, optionId } from '@/core/a11y/listbox.utils';
import { startAlign } from '@/core/core.styles';
import { Scroll } from '@/core/primitives/Scroll';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { styles as selectStyles, themed as selectThemed } from '@/inputs/select/select.styles';
import { themed } from '@/inputs/tags/tags.styles';
import type { SuggestionListProps } from '@/inputs/tags/tags.types';

/** Select's rows under the field. The caret stays in the text, and arrow keys move the highlight. */
export const SuggestionList = ({ id, label, items, active, onPick, slots }: SuggestionListProps) => {
  const theme = useTheme();
  const dir = useDirection();
  const sheet = themed(theme);
  return (
    <View id={id} aria-label={label} style={[sheet.suggestions, slots?.suggestions]} role={GRID_ROLE.listbox} {...KEEP_FOCUS}>
      <Scroll nestedScrollEnabled>
        {items.map((item, i) => (
          <Touchable
            key={item}
            id={optionId(id, i)}
            role="option"
            aria-selected={i === active}
            aria-label={item}
            tabIndex={-1}
            onPress={() => onPick(item)}
            style={[selectStyles.option, selectThemed(theme).row, i === active && sheet.suggestionActive, slots?.suggestion]}
          >
            <Text numberOfLines={1} style={[startAlign[dir], selectStyles.flex]}>
              {item}
            </Text>
          </Touchable>
        ))}
      </Scroll>
    </View>
  );
};
