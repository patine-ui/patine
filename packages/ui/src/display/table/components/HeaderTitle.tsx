import type { StyleProp, TextStyle } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { useSpringPop } from '@/core/animation/hooks/useSpringPop';
import { useTurnStyle } from '@/core/animation/hooks/useTurnStyle';
import { Text } from '@/core/primitives/Text';
import { View } from '@/core/primitives/View';
import { useDirection, useTheme } from '@/core/theme/ThemeProvider';
import { SORT_ARROW } from '@/display/table/table.constants';
import { styles, themed } from '@/display/table/table.styles';
import type { TableAlign, TableSort } from '@/display/table/table.types';
import { getTextAlign } from '@/display/table/table.utils';

interface Props {
  title: string;
  align: TableAlign | undefined;
  /** Leaves room for the arrow, so the title keeps its place as the sort comes and goes. Default: false */
  sortable?: boolean;
  /** The table's sort, when it sorts by this column */
  sort: TableSort | null;
  style?: StyleProp<TextStyle>;
}

/** The arrow after a title: it pops in as the table sorts by the column, and turns over for the other way. */
const SortArrow = ({ sort }: { sort: TableSort | null }) => {
  const { snap, bounce } = useTheme().motion.springs;
  const shown = useSpringPop(!!sort, bounce);
  const turned = useTurnStyle(sort?.direction === 'desc', snap, undefined, 0);
  return (
    <FeelView aria-hidden style={shown}>
      <FeelView style={turned}>
        <Text size="sm" weight="medium">
          {SORT_ARROW.asc}
        </Text>
      </FeelView>
    </FeelView>
  );
};

/** A column's title, with the sort arrow when the table sorts by it. */
export const HeaderTitle = ({ title, align, sortable = false, sort, style }: Props) => {
  const sheet = themed(useTheme());
  const dir = useDirection();
  const text = (
    <Text
      size="sm"
      weight="medium"
      color="textSecondary"
      numberOfLines={1}
      style={[styles.shrink, getTextAlign(align, dir), sort && sheet.sorted, style]}
    >
      {title}
    </Text>
  );
  if (!sortable) return text;
  // An end-aligned title keeps its edge over the numbers under it: its arrow goes before it.
  return (
    <View style={[styles.headerTitle, sheet.headerTitle]}>
      {align === 'end' ? <SortArrow sort={sort} /> : null}
      {text}
      {align === 'end' ? null : <SortArrow sort={sort} />}
    </View>
  );
};
