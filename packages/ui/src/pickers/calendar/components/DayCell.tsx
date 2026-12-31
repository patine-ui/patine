import { memo } from 'react';

import { focusRing } from '@/core/a11y/a11y.utils';
import { GRID_ROLE } from '@/core/a11y/grid.utils';
import { useGridCell } from '@/core/a11y/hooks/useFocusGrid';
import { useFocusVisible } from '@/core/a11y/hooks/useFocusVisible';
import { pressWithKeys } from '@/core/a11y/press.utils';
import { FeelView } from '@/core/animation/feel';
import { withFeel } from '@/core/animation/feel.utils';
import { useLiftStyle } from '@/core/animation/hooks/useLiftStyle';
import { usePressFeel } from '@/core/animation/hooks/usePressFeel';
import { IS_WEB } from '@/core/core.constants';
import { cs } from '@/core/core.styles';
import { useFeedback } from '@/core/feedback/FeedbackScope';
import { useTouchFeedback } from '@/core/hooks/useTouchFeedback';
import { useKeptTap } from '@/core/primitives/keptTaps';
import { Text } from '@/core/primitives/Text';
import { TouchFeedback } from '@/core/primitives/TouchFeedback';
import { Pressable, View } from '@/core/primitives/View';
import { formatDate, toDateKey } from '@/core/utils/date.utils';
import { toLocaleDigits } from '@/core/utils/digits.utils';
import { DAY_FEEL, MAX_MARKING_DOTS } from '@/pickers/calendar/calendar.constants';
import { styles, themed } from '@/pickers/calendar/calendar.styles';
import type { DayCellProps } from '@/pickers/calendar/calendar.types';
import {
  getCellHeight,
  getDayBox,
  getDayLook,
  getDayRank,
  getDaySize,
  getDayTextStyle,
  getDotColor,
} from '@/pickers/calendar/calendar.utils';

const ACCESSIBLE_DATE: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };

export const DayCell = memo(
  ({ grid, state, hidden, marked, multiple, height, locale, renderDay, onSelect, theme, slots }: DayCellProps) => {
    const { giveFeedback } = useFeedback();
    const touch = useTouchFeedback(theme, state.disabled);
    const feel = usePressFeel(theme, state.disabled);
    const lifted = useLiftStyle(feel, DAY_FEEL);
    // ponytail: not on Touchable, whose feedback fills the whole cell; here it fills the day's square.
    const focus = useFocusVisible();
    const cell = useGridCell(grid, { value: toDateKey(state.date), rank: getDayRank(state) });
    const select = (day: Date) => {
      giveFeedback(state.selected && !multiple ? 'stay' : 'select');
      onSelect(day);
    };
    const press = state.disabled ? undefined : () => select(state.date);
    const keepTap = useKeptTap(press);
    if (hidden) return <View style={[styles.cell, getCellHeight(height)]} />;
    const { date, selected, disabled, outside, today, marking } = state;
    const c = theme.colors;
    const sheet = themed(theme);
    const size = getDaySize(height);
    const look = getDayLook(state);
    const radius = theme.radius.sm;

    return (
      <Pressable
        ref={cell.ref}
        {...withFeel(feel, touch.handlers)}
        // Said this way too: React Native Web's Pressable writes `aria-disabled` from it, over the one given.
        disabled={disabled}
        onPress={press}
        onTouchEnd={keepTap}
        onKeyDown={IS_WEB ? pressWithKeys : undefined}
        onFocus={() => {
          focus.onFocus();
          cell.onFocus?.();
        }}
        onBlur={focus.onBlur}
        style={[styles.cell, getCellHeight(height), focus.focusVisible ? focusRing(c.primary) : cs.noOutline, slots?.day]}
        // A day that can't be picked is still read with the arrow keys, so it can be the Tab stop.
        tabIndex={cell.focusable === false ? -1 : 0}
        role={GRID_ROLE.cell}
        aria-label={formatDate(date, locale, ACCESSIBLE_DATE)}
        // The days between a range's ends are chosen too.
        aria-selected={selected || state.inRange}
        aria-current={IS_WEB && today ? 'date' : undefined}
        aria-disabled={disabled}
      >
        {() => (
          <>
            {renderDay ? <TouchFeedback {...touch.feedback} shape={slots?.day} /> : null}
            {renderDay ? (
              renderDay(state, theme)
            ) : (
              <FeelView
                style={[
                  styles.dayInner,
                  getDayBox(size, radius),
                  look.filled && !marked && sheet.filled,
                  look.todaySurface && sheet.todaySurface,
                  slots?.dayInner,
                  today && slots?.todayDay,
                  selected && !marked && slots?.selectedDay,
                  lifted,
                ]}
              >
                <TouchFeedback
                  {...touch.feedback}
                  shape={[{ borderRadius: radius }, slots?.dayInner, today && slots?.todayDay, selected && !marked && slots?.selectedDay]}
                />
                <Text
                  theme={theme}
                  weight={selected || today ? 'semibold' : 'regular'}
                  style={[
                    getDayTextStyle(state, c),
                    slots?.dayText,
                    outside && slots?.outsideDayText,
                    disabled && slots?.disabledDayText,
                    today && slots?.todayDayText,
                    selected && slots?.selectedDayText,
                  ]}
                >
                  {toLocaleDigits(date.getDate(), locale)}
                </Text>
                {marking?.label ? (
                  <Text style={[styles.dayLabel, look.filled ? sheet.labelOnFill : sheet.label, slots?.dayLabel]} numberOfLines={1}>
                    {marking.label}
                  </Text>
                ) : null}
                {marking?.dots?.length ? (
                  <View style={styles.dots}>
                    {marking.dots.slice(0, MAX_MARKING_DOTS).map((color, i) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: dots are positional and may repeat a colour.
                      <View key={i} style={[styles.dot, look.filled ? sheet.dotOnFill : getDotColor(color), slots?.dot]} />
                    ))}
                  </View>
                ) : null}
              </FeelView>
            )}
          </>
        )}
      </Pressable>
    );
  }
);
