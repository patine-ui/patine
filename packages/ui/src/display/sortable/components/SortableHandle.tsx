import { FeelView } from '@/core/animation/feel';
import { useGlowStyle } from '@/core/animation/hooks/useGlowStyle';
import { useLiftStyle } from '@/core/animation/hooks/useLiftStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { Pressable, View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { useSortableRow } from '@/display/sortable/SortableContext';
import { GRIP_FEEL, GRIP_REST } from '@/display/sortable/sortable.constants';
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
  const off = !row || row.disabled;
  const feel = usePressFeel(theme, off);
  const lifted = useLiftStyle(feel, GRIP_FEEL);
  const warmed = useGlowStyle(feel.hover, { from: GRIP_REST, or: feel.held });
  const mark = themed(theme).mark;
  return (
    <Pressable
      accessible={false}
      tabIndex={-1}
      aria-hidden
      aria-label={accessibilityLabel}
      disabled={off}
      onHoverIn={feel.handlers.onHoverIn}
      onHoverOut={feel.handlers.onHoverOut}
      onPressIn={() => {
        feel.handlers.onPressIn();
        row?.lift();
      }}
      onPressOut={() => {
        feel.handlers.onPressOut();
        row?.release();
      }}
      hitSlop={4}
      style={[styles.handle, style]}
      testID={testID}
    >
      <FeelView style={[styles.dots, lifted, warmed]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={[styles.dot, mark]} />
        ))}
      </FeelView>
    </Pressable>
  );
};
