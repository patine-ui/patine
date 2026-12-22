import type { StyleProp, TextStyle } from 'react-native';

import { Text } from '@/core/primitives/Text';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { TABLE_DESIGN } from '@/display/table/table.constants';
import { styles } from '@/display/table/table.styles';
import type { TableAlign } from '@/display/table/table.types';
import { getCellFont, getTextAlign } from '@/display/table/table.utils';

interface Props {
  value: unknown;
  align: TableAlign | undefined;
  /** A total in the footer. Default: false */
  strong?: boolean;
  style?: StyleProp<TextStyle>;
}

/** A cell's value as text, lined up with its column. */
export const TableText = ({ value, align, strong = false, style }: Props) => {
  const { cellSize } = TABLE_DESIGN[useTheme().design];
  const dir = useDirection();
  return (
    <Text
      size={cellSize}
      weight={strong ? 'semibold' : undefined}
      font={getCellFont(value, align)}
      style={[getTextAlign(align, dir), styles.numbers, style]}
    >
      {value === null || value === undefined ? '' : String(value)}
    </Text>
  );
};
