import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

import { FeelView } from '@/core/animation/feel';
import { styles } from '@/pickers/calendar/calendar.styles';
import type { WeekFoldProps } from '@/pickers/calendar/calendar.types';
import { getCollapseDate, getWeekStart } from '@/pickers/calendar/calendar.utils';
import { useCalendarExpansion } from '@/pickers/calendar/hooks/useCalendarExpansion';

const nothing = () => undefined;

/** A month that folds to the week of `day` and back, that week staying in place. `children` gets the one row to draw once folded. */
export const WeekFold = ({ folded, month, day, today, firstDayOfWeek, fixedWeeks, rowHeight, spring, children }: WeekFoldProps) => {
  const weekStart = getWeekStart(getCollapseDate(month, day, today), firstDayOfWeek);
  // As drawn: an app's own styles can make a week higher than its days.
  const [weekHeight, setWeekHeight] = useState(rowHeight);
  const { showsMonth, still, grid, row, clipStyle, gridStyle } = useCalendarExpansion({
    expanded: !folded,
    setExpanded: nothing,
    weekStart,
    month,
    firstDayOfWeek,
    fixedWeeks,
    selected: day,
    today,
    rowHeight: weekHeight,
    spring,
    showWeek: nothing,
    showMonth: nothing,
  });
  const measure = (e: LayoutChangeEvent) => {
    if (showsMonth) setWeekHeight(e.nativeEvent.layout.height / grid.length);
  };
  return (
    <FeelView style={[!(showsMonth && still) && styles.expandClip, clipStyle]}>
      {/* Another view for the week: on a phone, one whose animated style is taken away keeps the last place it was moved to. */}
      <FeelView key={showsMonth ? 'month' : 'week'} style={gridStyle} onLayout={measure}>
        {children(showsMonth ? null : row)}
      </FeelView>
    </FeelView>
  );
};
