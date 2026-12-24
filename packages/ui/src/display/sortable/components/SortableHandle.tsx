import { useSharedValue } from 'react-native-reanimated';

import { DragArea } from '@/core/animation/drag';
import { FeelView } from '@/core/animation/feel';
import { useGripStyles } from '@/core/animation/hooks/useGripStyles';
import { softRow } from '@/core/components/softRow.styles';
import { View } from '@/core/primitives/View';
import { useTheme } from '@/core/theme/ThemeProvider';
import { useSortableRow } from '@/display/sortable/SortableContext';
import { styles, themed } from '@/display/sortable/sortable.styles';
import type { SortableHandleProps } from '@/display/sortable/sortable.types';

const DOTS = [styles.dotTop, styles.dotMiddle, styles.dotBottom];

/**
 * Put it in a SortableList row: it takes the row at once, with no wait. Six dots that run together into one bar in the hand, hidden from
 * screen readers, which move rows with actions instead. A row that stays has none.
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
  const none = useSharedValue(0);
  const grip = useGripStyles(
    { hover: row?.hover ?? none, held: row?.held ?? none },
    { rest: theme.colors.textSecondary, holding: theme.colors.primary }
  );
  const sheet = themed(theme);
  if (row && !row.free) return null;
  const mark = (
    <View aria-hidden aria-label={accessibilityLabel} style={[styles.handle, style]} testID={testID}>
      {row?.up ? <View style={[styles.chevron, styles.chevronUp, sheet.chevron]} /> : null}
      <FeelView style={[styles.mark, grip.mark]}>
        {[grip.first, grip.second].map((column, side) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: two columns that never change places
          <FeelView key={side} style={[styles.column, column]}>
            {DOTS.map((place) => (
              <FeelView key={place.top} style={[styles.dot, place, grip.dot]} />
            ))}
          </FeelView>
        ))}
        <FeelView style={[styles.bar, softRow(theme).bar, sheet.bar, grip.bar]} />
      </FeelView>
      {row?.down ? <View style={[styles.chevron, styles.chevronDown, sheet.chevron]} /> : null}
    </View>
  );
  return row ? <DragArea gesture={row.gripGesture}>{mark}</DragArea> : mark;
};
