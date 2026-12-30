import { FeelView } from '@/core/animation/feel';
import { styles } from '@/pickers/calendar/calendar.styles';
import type { WeekFoldProps } from '@/pickers/calendar/calendar.types';
import { getCollapseDate, getWeekStart } from '@/pickers/calendar/calendar.utils';
import { useCalendarExpansion } from '@/pickers/calendar/hooks/useCalendarExpansion';

const nothing = () => undefined;

/** A month that folds to the week of `day` and back, that week staying in place. `children` gets the one row to draw once folded. */
export const WeekFold = ({ folded, month, day, today, firstDayOfWeek, fixedWeeks, rowHeight, spring, children }: WeekFoldProps) => {
  const weekStart = getWeekStart(getCollapseDate(month, day, today), firstDayOfWeek);
  const { showsMonth, row, clipStyle, gridStyle } = useCalendarExpansion({
    expanded: !folded,
    setExpanded: nothing,
    weekStart,
    month,
    firstDayOfWeek,
    fixedWeeks,
    selected: day,
    today,
    rowHeight,
    spring,
    showWeek: nothing,
    showMonth: nothing,
  });
  return (
    <FeelView style={[styles.expandClip, clipStyle]}>
      <FeelView style={gridStyle}>{children(showsMonth ? null : row)}</FeelView>
    </FeelView>
  );
};
