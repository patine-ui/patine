import { Pressable, View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { useSortableRow } from '@/display/sortable/SortableContext';
import { styles, themed } from '@/display/sortable/sortable.styles';
import type { SortableHandleProps } from '@/display/sortable/sortable.types';

/**
 * Put it in a SortableList row: pressing it lifts the row at once, with no long press. A six-dot
 * grip, hidden from screen readers, which move rows with actions instead.
 */
export const SortableHandle = ({
  'aria-label': accessibilityLabel = 'Drag to reorder',
  theme: themeProp,
  style,
  testID,
}: SortableHandleProps) => {
  const row = useSortableRow();
  const own = useTheme(themeProp);
  const theme = themeProp ? own : (row?.theme ?? own);
  const mark = themed(theme).mark;
  return (
    <Pressable
      accessible={false}
      tabIndex={-1}
      aria-hidden
      aria-label={accessibilityLabel}
      disabled={!row || row.disabled}
      onPressIn={row?.lift}
      onPressOut={row?.release}
      hitSlop={4}
      style={[styles.handle, style]}
      testID={testID}
    >
      <View style={styles.dots}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={[styles.dot, mark]} />
        ))}
      </View>
    </Pressable>
  );
};
