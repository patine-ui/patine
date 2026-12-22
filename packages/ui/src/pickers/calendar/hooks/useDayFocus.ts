import { useCallback, useLayoutEffect, useRef } from 'react';
import type { KeyDownEvent } from 'react-native';

import { useFocusGrid } from '@/core/a11y/hooks/useFocusGrid';
import { IS_WEB } from '@/core/core.constants';
import { useDirection } from '@/core/theme/ThemeProvider';
import { clampDate, toDateKey } from '@/core/utils/date.utils';
import type { DayGridProps } from '@/pickers/calendar/calendar.types';
import { getDateForKey } from '@/pickers/calendar/calendar.utils';

/**
 * Arrow keys through the days, on the web: a day the grid doesn't show turns to its month or week first (`onShowDate`), and
 * focus lands on it once it's drawn. A pressed day of another month is followed there too.
 */
export const useDayFocus = ({ weeks, minDate, maxDate, onDayPress, onShowDate }: DayGridProps) => {
  const grid = useFocusGrid();
  const rtl = useDirection() === 'rtl';
  const goal = useRef<string | undefined>(undefined);

  // Every render: the day may be drawn by this one.
  useLayoutEffect(() => {
    if (goal.current && grid.focus(goal.current)) goal.current = undefined;
  });

  // React draws what a press or a key changes before any timer runs. A day not drawn by then isn't coming, since the app kept
  // its value or month, and the next render, for any reason, would pull focus there.
  const headFor = useCallback((date: Date) => {
    const key = toDateKey(date);
    goal.current = key;
    setTimeout(() => {
      if (goal.current === key) goal.current = undefined;
    }, 0);
  }, []);

  const onSelect = useCallback(
    (date: Date) => {
      if (IS_WEB) headFor(date);
      onDayPress(date);
    },
    [headFor, onDayPress]
  );

  const onKeyDown = (e: KeyDownEvent) => {
    const { key, shiftKey, altKey, ctrlKey, metaKey } = e.nativeEvent;
    if (altKey || ctrlKey || metaKey) return;
    const focused = grid.focusedValue();
    const from = weeks.flat().find((day) => toDateKey(day.date) === focused)?.date;
    const to = from && getDateForKey(key, from, weeks[0]?.[0]?.date.getDay() ?? 0, rtl, shiftKey);
    if (!to) return;
    e.preventDefault();
    e.stopPropagation();
    const date = clampDate(to, minDate, maxDate);
    if (grid.focus(toDateKey(date))) return;
    headFor(date);
    onShowDate(date);
  };

  return {
    grid,
    onSelect,
    keys: IS_WEB ? { onKeyDown } : {},
  };
};
