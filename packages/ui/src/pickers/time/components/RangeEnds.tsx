import { ROVING_AXIS } from '@/core/a11y/a11y.constants';
import { useRovingGroup, useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { ChevronMark } from '@/core/components/ChevronMark';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { useLabels } from '@/core/theme/ThemeProvider';
import { CELL_FEEL } from '@/pickers/time/time.constants';
import { styles, themed } from '@/pickers/time/time.styles';
import type { RangeEndsProps } from '@/pickers/time/time.types';

type RangeEndItem = RangeEndsProps['items'][number];

/** Start and End as large time boxes side by side, labelled above. */
export const RangeEnds = ({ items, active, onSelect, duration, theme, renderPicker, testID }: RangeEndsProps) => {
  const words = useLabels();
  const [start, end] = items;
  const roving = useRovingGroup(active, (next) => onSelect(next === end.end ? end.end : start.end));
  const startStop = useRovingItem(roving, start.end, false, ROVING_AXIS.horizontal);
  const endStop = useRovingItem(roving, end.end, false, ROVING_AXIS.horizontal);
  const radio = (item: RangeEndItem) => ({
    ref: (item === start ? startStop : endStop).ref,
    ...(item === start ? startStop : endStop).itemProps,
    onPress: () => onSelect(item.end),
    role: 'radio' as const,
    'aria-label': `${item.label} ${item.time}`,
    'aria-checked': item.end === active,
    testID: testID && `${testID}-${item.end}`,
  });

  const box = (item: RangeEndItem) => {
    const on = item.end === active;
    return (
      <View style={[cs.shrink, themed(theme).gapXs]}>
        <Text theme={theme} size="xs" weight="medium" color={on ? 'primaryText' : 'textSecondary'}>
          {item.label}
        </Text>
        <Touchable
          theme={theme}
          pressFeel={CELL_FEEL}
          {...radio(item)}
          style={[styles.rangeBox, themed(theme).box, on && themed(theme).boxOn]}
        >
          {/* Large text gets smaller before the two boxes run off a narrow phone. */}
          <Text
            theme={theme}
            size="lg"
            font="numeric"
            weight="medium"
            color={on ? 'primaryText' : 'text'}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {item.time}
          </Text>
        </Touchable>
      </View>
    );
  };
  return (
    <View>
      <View role="radiogroup" aria-label={words.time.range} style={styles.rangeBoxes} testID={testID}>
        {box(items[0])}
        <View style={styles.rangeArrow}>
          <ChevronMark />
          <Text theme={theme} size="xs" color="textSecondary">
            {duration}
          </Text>
        </View>
        {box(items[1])}
      </View>
      {renderPicker(active)}
    </View>
  );
};
