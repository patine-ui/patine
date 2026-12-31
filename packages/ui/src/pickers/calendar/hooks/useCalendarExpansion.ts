import { useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useSharedValue } from 'react-native-reanimated';

import type { SpringShape } from '@/core/animation/animation.types';
import { holdAt, springTo } from '@/core/animation/feel.utils';
import { useDragClick } from '@/core/animation/hooks/useDragClick';
import { useRevealStyles } from '@/core/animation/hooks/useRevealStyles';
import { IS_WEB } from '@/core/core.constants';
import type { HostRef } from '@/core/core.types';
import { useDrag } from '@/core/hooks/useDrag';
import { buildMonthGrid } from '@/core/utils/date.utils';
import type { CalendarExpansion } from '@/pickers/calendar/calendar.types';
import { getCollapseDate, getDragProgress, getExpandMonth, getWeekRow, shouldExpand } from '@/pickers/calendar/calendar.utils';

interface UseCalendarExpansionParams {
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  weekStart: Date;
  month: Date;
  firstDayOfWeek: number;
  /** Six rows in every month. Default: true */
  fixedWeeks?: boolean;
  selected: Date | null;
  today: Date;
  rowHeight: number;
  spring: SpringShape;
  showWeek: (date: Date) => void;
  showMonth: (date: Date) => void;
}

/**
 * Opening a week into its month and folding it back, with the handle or a drag the month follows. The month grid is
 * drawn while open or moving, clipped to a height that grows from one row to all of them, and shifted up so the week it
 * opens from or folds into stays in place.
 */
export const useCalendarExpansion = ({
  expanded,
  setExpanded,
  weekStart,
  month,
  firstDayOfWeek,
  fixedWeeks = true,
  selected,
  today,
  rowHeight,
  spring,
  showWeek,
  showMonth,
}: UseCalendarExpansionParams): CalendarExpansion => {
  const progress = useSharedValue(expanded ? 1 : 0);
  const [showsMonth, setShowsMonth] = useState(expanded);
  const [still, setStill] = useState(true);
  // On a phone, a view whose animated style is taken away keeps the last place it was moved to, so the week gets another one. Not as the
  // month opens: the finger that opens it is on that view.
  const [folds, setFolds] = useState(0);
  const dragFrom = useRef(0);
  const grid = useMemo(
    () => buildMonthGrid(month.getFullYear(), month.getMonth(), firstDayOfWeek, fixedWeeks),
    [firstDayOfWeek, fixedWeeks, month]
  );
  const row = getWeekRow(grid, weekStart);
  const travel = (grid.length - 1) * rowHeight;

  const openMonth = () => {
    showMonth(getExpandMonth(weekStart, selected));
    setShowsMonth(true);
  };
  const animateTo = (open: boolean, velocity?: number) => {
    setStill(false);
    springTo(progress, open ? 1 : 0, spring, {
      velocity,
      // Past its place it would show a gap.
      clamp: true,
      onEnd: () => {
        setStill(true);
        if (open) return;
        setShowsMonth(false);
        if (!IS_WEB) setFolds((count) => count + 1);
      },
    });
  };

  const mountedOnce = useRef(false);
  // Before paint, so the month opens from the week shown and folds into the week of the day picked in it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only opening or folding moves the other view.
  useLayoutEffect(() => {
    if (!mountedOnce.current) {
      mountedOnce.current = true;
      return;
    }
    if (expanded) openMonth();
    else showWeek(getCollapseDate(month, selected, today));
    animateTo(expanded);
  }, [expanded]);

  // A mouse let go on the handle would press it too, and undo the drag.
  const root = useRef<HostRef>(null);
  const click = useDragClick(root, IS_WEB);
  const panHandlers = useDrag({
    vertical: true,
    onStart: () => {
      click.hold();
      setStill(false);
      dragFrom.current = holdAt(progress);
      if (!expanded) openMonth();
    },
    onMove: ({ dy }) => progress.set(getDragProgress(dragFrom.current, dy, travel)),
    onEnd: ({ dy, vy }) => {
      click.release();
      const open = shouldExpand(getDragProgress(dragFrom.current, dy, travel), vy, dragFrom.current);
      if (open === expanded) animateTo(open, travel ? vy / travel : 0);
      else setExpanded(open);
    },
    onCancel: () => {
      click.release();
      animateTo(expanded);
    },
  });

  const styles = useRevealStyles(progress, { from: rowHeight, to: grid.length * rowHeight, offset: row * rowHeight });

  return {
    showsMonth,
    still,
    grid,
    row,
    root,
    panHandlers,
    clipStyle: styles.clip,
    gridStyle: showsMonth ? styles.content : undefined,
    gridKey: folds,
  };
};
