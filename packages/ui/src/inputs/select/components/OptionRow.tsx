import { memo } from 'react';

import { focusRing } from '@/core/a11y/a11y.utils';
import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { IS_WEB } from '@/core/core.constants';
import { cs, startAlign } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useDirection } from '@/core/theme/ThemeProvider';
import { styles, themed } from '@/inputs/select/select.styles';
import type { OptionRowProps } from '@/inputs/select/select.types';
import { listRow, rowFeedback } from '@/inputs/select/select.utils';
import { Check } from './Check';

const OptionRowImpl = <T,>({
  id,
  active,
  ring,
  option,
  selected,
  disabled,
  multiple,
  showCheckmarks,
  renderOption,
  onToggle,
  theme,
  slots,
}: OptionRowProps<T>) => {
  const dir = useDirection();
  const sheet = themed(theme);
  return (
    <Touchable
      feedback={rowFeedback(selected, multiple)}
      theme={theme}
      disabled={disabled}
      onPress={() => onToggle(option)}
      {...listRow(id)}
      role={IS_WEB ? GRID_ROLE.option : multiple ? 'checkbox' : 'button'}
      aria-selected={selected}
      aria-checked={!IS_WEB && multiple ? selected : undefined}
      aria-label={option.label}
      style={[
        styles.option,
        sheet.row,
        selected && sheet.rowOn,
        active && sheet.rowActive,
        ring && [focusRing(theme.colors.primary), cs.insetRing],
        disabled && styles.disabledOption,
        slots?.option,
        selected && slots?.selectedOption,
      ]}
    >
      {renderOption ? (
        renderOption({ option, selected, disabled, theme })
      ) : (
        <>
          {option.icon ? <View style={[styles.icon, sheet.leading]}>{option.icon}</View> : null}
          <View style={styles.flex}>
            <Text
              theme={theme}
              weight={selected ? 'medium' : 'regular'}
              numberOfLines={1}
              style={[startAlign[dir], slots?.optionLabel, selected && slots?.selectedOptionLabel]}
            >
              {option.label}
            </Text>
            {option.description ? (
              <Text
                theme={theme}
                size="sm"
                color="textSecondary"
                numberOfLines={2}
                style={[startAlign[dir], styles.description, slots?.optionDescription]}
              >
                {option.description}
              </Text>
            ) : null}
          </View>
          {showCheckmarks && (multiple || selected) ? (
            <Check selected={selected} multiple={multiple} theme={theme} style={slots?.check} />
          ) : null}
        </>
      )}
    </Touchable>
  );
};

export const OptionRow = memo(OptionRowImpl) as typeof OptionRowImpl;
