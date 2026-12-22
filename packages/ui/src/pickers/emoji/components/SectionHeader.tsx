import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { IS_WEB } from '@/core/core.constants';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { styles } from '@/pickers/emoji/emoji.styles';
import type { SectionHeaderProps } from '@/pickers/emoji/emoji.types';

export const SectionHeader = ({ label, theme, slots }: SectionHeaderProps) => (
  <View role={GRID_ROLE.row} style={[styles.sectionHeader, slots?.sectionHeader]}>
    <Text
      role={IS_WEB ? 'rowheader' : undefined}
      theme={theme}
      size="xs"
      weight="semibold"
      color="textSecondary"
      style={slots?.sectionHeaderText}
    >
      {label}
    </Text>
  </View>
);
