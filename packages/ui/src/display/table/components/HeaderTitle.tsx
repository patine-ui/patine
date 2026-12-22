import type { StyleProp, TextStyle } from 'react-native';

import { Text } from '@/core/primitives/Text';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { SORT_ARROW } from '@/display/table/table.constants';
import { themed } from '@/display/table/table.styles';
import type { TableAlign, TableSort } from '@/display/table/table.types';
import { getTextAlign } from '@/display/table/table.utils';

interface Props {
  title: string;
  align: TableAlign | undefined;
  /** The table's sort, when it sorts by this column */
  sort: TableSort | null;
  style?: StyleProp<TextStyle>;
}

/** A column's title, with the sort arrow when the table sorts by it. */
export const HeaderTitle = ({ title, align, sort, style }: Props) => {
  const theme = useTheme();
  const dir = useDirection();
  return (
    <Text
      size="sm"
      weight="medium"
      color="textSecondary"
      numberOfLines={1}
      style={[getTextAlign(align, dir), sort && themed(theme).sorted, style]}
    >
      {sort ? `${title} ${SORT_ARROW[sort.direction]}` : title}
    </Text>
  );
};
