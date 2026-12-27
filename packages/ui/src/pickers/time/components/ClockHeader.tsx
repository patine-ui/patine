import { useRovingGroup, useRovingItem } from '@/core/a11y/hooks/useRovingFocus';
import { cs } from '@/core/core.styles';
import { Text } from '@/core/primitives/Text';
import { Touchable } from '@/core/primitives/Touchable';
import { View } from '@/core/primitives/View';
import { CELL_FEEL, CLOCK_MODE } from '@/pickers/time/time.constants';
import { styles, themed } from '@/pickers/time/time.styles';
import type { ClockPartProps } from '@/pickers/time/time.types';
import { ClockField } from './ClockField';

const PERIOD = ['am', 'pm'] as const;

/** The chosen time in large type, to point the dial at the hours or minutes or to type them; AM/PM beside them on a 12h clock. */
export const ClockHeader = ({ dial, theme, testID }: ClockPartProps) => {
  const roving = useRovingGroup(PERIOD[Number(dial.isPM)], (next) => dial.selectPeriod(next === PERIOD[1]));
  const am = useRovingItem(roving, PERIOD[0], false);
  const pm = useRovingItem(roving, PERIOD[1], false);
  const period = (isPM: boolean) => {
    const { ref, itemProps } = isPM ? pm : am;
    const active = dial.isPM === isPM;
    return (
      <Touchable
        ref={ref}
        {...itemProps}
        pressFeel={CELL_FEEL}
        theme={theme}
        onPress={() => dial.selectPeriod(isPM)}
        role="radio"
        aria-checked={active}
        style={[styles.periodHalf, active && themed(theme).halfOn]}
      >
        <Text theme={theme} size="sm" weight="medium" color={active ? 'primaryText' : 'textSecondary'}>
          {dial.periods[isPM ? 1 : 0]}
        </Text>
      </Touchable>
    );
  };

  return (
    <View style={[styles.header, dial.typing && styles.headerTop, themed(theme).gapSm]}>
      <View style={[styles.header, cs.ltr, dial.typing && styles.headerTop, themed(theme).gapSm]}>
        <ClockField field={CLOCK_MODE.hour} dial={dial} theme={theme} testID={testID} />
        <Text theme={theme} size="xl" style={styles.fieldText}>
          :
        </Text>
        <ClockField field={CLOCK_MODE.minute} dial={dial} theme={theme} testID={testID} />
      </View>
      {dial.is12 ? (
        <View role="radiogroup" style={[styles.period, themed(theme).period]}>
          {period(false)}
          {period(true)}
        </View>
      ) : null}
    </View>
  );
};
