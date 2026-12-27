import { focusRing } from '@/core/a11y/a11y.utils';
import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { cs, startAlign } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { useDirection } from '@/core/theme/ThemeProvider';
import { CREATE_ICON } from '@/inputs/select/select.constants';
import { styles, themed } from '@/inputs/select/select.styles';
import type { CreateRowProps } from '@/inputs/select/select.types';
import { listRow } from '@/inputs/select/select.utils';

/** The last row while the search matches no option's label: offers the typed text as a new option. */
export const CreateRow = ({ id, active, ring, text, label, onCreate, theme, slots }: CreateRowProps) => {
  const dir = useDirection();
  const sheet = themed(theme);
  return (
    <Touchable
      theme={theme}
      onPress={() => onCreate(text)}
      {...listRow(id)}
      role={GRID_ROLE.option}
      aria-label={label}
      style={[
        styles.option,
        sheet.row,
        active && sheet.rowActive,
        ring && [focusRing(theme.colors.primary), cs.insetRing],
        slots?.createOption,
      ]}
    >
      <Text size="lg" weight="medium" color="primaryText" style={sheet.leading}>
        {CREATE_ICON}
      </Text>
      <Text
        theme={theme}
        weight="medium"
        color="primaryText"
        numberOfLines={1}
        style={[startAlign[dir], styles.flex, slots?.createOptionLabel]}
      >
        {label}
      </Text>
    </Touchable>
  );
};
