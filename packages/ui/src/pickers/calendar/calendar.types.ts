import type React from 'react';
import type { GestureResponderHandlers, StyleProp, ViewStyle } from 'react-native';

import type { Locale, SlotStyles, ThemableProps, Theme } from '@/core';
import type { SpringShape } from '@/core/animation/animation.types';
import type { DeepPartial, FocusGrid, HostRef, ValueOf } from '@/core/core.types';
import type { ChoiceListProps } from '@/inputs/segmented/segmented.types';
import type { ARROW_DIRECTION, CALENDAR_MODE, CALENDAR_VIEW, WEEKDAY_FORMAT } from './calendar.constants';

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

/** The presets row's ChipGroup props, plus `variant`, without the ones the calendar sets from the presets and the range. */
export type RangePresetsListProps = Omit<ChoiceListProps<DateRange>, 'items' | 'value' | 'onValueChange' | 'isEqual'>;

/** A shortcut that selects a whole range at once, such as "Last 7 days". */
export interface DateRangePreset {
  label: string;
  start: Date;
  end: Date;
}

export interface MarkedDate {
  /** Dot colors under the day number */
  dots?: string[];
  disabled?: boolean;
  /** Small text under the day (e.g. a price) */
  label?: string;
  textColor?: string;
}

export type CalendarSlot =
  | 'container'
  | 'header'
  | 'headerTitle'
  | 'arrow'
  | 'arrowText'
  | 'weekdays'
  | 'weekdayText'
  | 'week'
  | 'day'
  | 'dayInner'
  | 'dayText'
  | 'selectedDay'
  | 'selectedDayText'
  | 'todayDay'
  | 'todayDayText'
  | 'disabledDayText'
  | 'outsideDayText'
  | 'rangeBand'
  | 'dot'
  | 'dayLabel'
  | 'gridCell'
  | 'gridCellText'
  | 'expandHandle';

export interface DayState {
  date: Date;
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
  /** The calendar picks ranges, so a chosen day is a range end, even the first tap of a range not finished yet. */
  ranged: boolean;
  today: boolean;
  disabled: boolean;
  outside: boolean;
  marking?: MarkedDate;
}

export type ArrowDirection = ValueOf<typeof ARROW_DIRECTION>;

export interface Weekday {
  /** 0 = Sunday ... 6 = Saturday */
  key: number;
  label: string;
}

export interface CalendarBaseProps extends ThemableProps {
  /** A BCP 47 language tag for names and formats, e.g. 'en-US'. Default: the device's */
  locale?: Locale;
  /** The earliest day that can be picked; earlier days are dimmed */
  minDate?: Date;
  /** The latest day that can be picked; later days are dimmed */
  maxDate?: Date;
  /** Return true to disable a day */
  isDateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday ... 6 = Saturday. Default: the locale's, and without one the device's */
  firstDayOfWeek?: number;
  /** Keyed by `YYYY-MM-DD` */
  markedDates?: Record<string, MarkedDate>;
  /** Month shown initially. Default: the selected date or today */
  initialMonth?: Date;
  /** Called with the first day of the month shown, when the user pages to another month */
  onMonthChange?: (month: Date) => void;
  /** The days of the previous and next months that fill the first and last weeks. Default: true */
  showOutsideDays?: boolean;
  /** Always render 6 weeks to keep the height stable. Default: true */
  fixedWeeks?: boolean;
  /** Swipe left or right to change months; a mouse has the arrows. Default: true */
  enableSwipe?: boolean;
  /** Tap the title to jump by month / year. Default: true */
  enableQuickJump?: boolean;
  /** 'short' (Sun), or 'narrow' (S). Default: 'short' */
  weekdayFormat?: ValueOf<typeof WEEKDAY_FORMAT>;
  /** The row of weekday names over the days. Default: true */
  showWeekdays?: boolean;
  /** Override the title text */
  formatTitle?: (month: Date, locale?: Locale) => string;
  /** Fully custom day cell */
  renderDay?: (state: DayState, theme: Theme) => React.ReactNode;
  /** Custom arrows */
  renderArrow?: (direction: ArrowDirection, disabled: boolean) => React.ReactNode;
  /** Years in the year grid, kept within minDate/maxDate. Default: ±100 from today */
  yearRange?: [number, number];
  /** Day cell height. Default: 44 */
  dayHeight?: number;
  /** The outer view, for layout */
  style?: StyleProp<ViewStyle>;
  /** Per-part style overrides */
  styles?: SlotStyles<CalendarSlot>;
  testID?: string;
}

export interface RangeRules {
  /** Minimum nights in a range (end - start, in days) */
  minRangeDays?: number;
  maxRangeDays?: number;
  /** Allow start === end. Default: true */
  allowSingleDayRange?: boolean;
}

export type CalendarSelectionProps =
  | { mode?: typeof CALENDAR_MODE.single; value?: Date | null; defaultValue?: Date | null; onValueChange?: (date: Date) => void }
  | ({
      mode: typeof CALENDAR_MODE.range;
      value?: DateRange;
      defaultValue?: DateRange;
      onValueChange?: (range: DateRange) => void;
      /** Chips above the days that pick a whole range in one tap, such as `getRangePresets()` */
      presets?: DateRangePreset[];
      /** Any ChipGroup prop for the presets row, such as `showArrows`, `renderItem` or `styles`; `variant: 'segmented'` draws it as a segmented control */
      presetsProps?: RangePresetsListProps;
    } & RangeRules)
  | {
      mode: typeof CALENDAR_MODE.multiple;
      value?: Date[];
      defaultValue?: Date[];
      onValueChange?: (dates: Date[]) => void;
      maxSelections?: number;
    }
  | ({
      mode: typeof CALENDAR_MODE.ranges;
      value?: DateRange[];
      defaultValue?: DateRange[];
      onValueChange?: (ranges: DateRange[]) => void;
      maxRanges?: number;
    } & RangeRules);

export type CalendarProps = CalendarBaseProps & CalendarSelectionProps;

export type WeekStripProps = Omit<
  CalendarBaseProps,
  'initialMonth' | 'onMonthChange' | 'showOutsideDays' | 'fixedWeeks' | 'enableQuickJump' | 'formatTitle' | 'yearRange'
> & {
  /** The value, when you control it */
  value?: Date | null;
  /** The value at first, when it keeps its own state */
  defaultValue?: Date | null;
  /** Called when the user changes the value; never when `value` changes from your code */
  onValueChange?: (date: Date) => void;
  /** A day in the week shown first. Default: the selected day or today */
  initialWeek?: Date;
  /** Fires with the first day of the week shown after an arrow or a swipe */
  onWeekChange?: (weekStart: Date) => void;
  /** Show the month title and the week arrows. Default: true */
  showHeader?: boolean;
  /** Override the title text. Default: the month and year most of the week falls in */
  formatTitle?: (weekStart: Date, locale?: Locale) => string;
};

export type ExpandableCalendarProps = Omit<WeekStripProps, 'initialWeek' | 'formatTitle'> & {
  /** Showing the whole month rather than one week (controlled) */
  expanded?: boolean;
  /** Initial state when uncontrolled. Default: false */
  defaultExpanded?: boolean;
  /** Fires when the user opens or folds the month: the handle, or a drag down or up */
  onExpandedChange?: (expanded: boolean) => void;
  /** A day in the week and month shown first. Default: the selected day or today */
  initialDate?: Date;
  /** Fires with the first of the month shown after an arrow or a swipe while open */
  onMonthChange?: (month: Date) => void;
  /** Override the title text. Default: the month and year shown */
  formatTitle?: (month: Date, locale?: Locale) => string;
};

export interface CalendarExpansion {
  /** The month grid is drawn: open, or animating */
  showsMonth: boolean;
  grid: Date[][];
  /** The row of the week it folds into */
  row: number;
  /** For the view the handlers are on */
  root: React.RefObject<HostRef | null>;
  /** Dragging down or up opens or folds the month, which follows the finger */
  panHandlers: GestureResponderHandlers;
  /** Neither opening, folding nor dragged */
  still: boolean;
  /** Clips the grid to one row folded and all of them open */
  clipStyle: ViewStyle;
  /** Shifts the month up so the week it opens from or folds into stays in place; none while folded */
  gridStyle?: ViewStyle;
  /** The grid's view is another one each time it has folded */
  gridKey: number;
}

export interface WeekFoldProps {
  folded: boolean;
  month: Date;
  /** The day whose week is left */
  day: Date | null;
  today: Date;
  firstDayOfWeek: number;
  fixedWeeks: boolean;
  rowHeight: number;
  spring: SpringShape;
  children: (row: number | null) => React.ReactNode;
}

export interface ExpandHandleProps {
  expanded: boolean;
  /** A drag from it opens and folds, so it keeps the touch from a page that scrolls (Android and web) */
  draggable: boolean;
  onPress: () => void;
  theme: Theme;
  slots?: SlotStyles<CalendarSlot>;
}

export type CalendarMode = NonNullable<CalendarSelectionProps['mode']>;

export type CalendarView = ValueOf<typeof CALENDAR_VIEW>;

/** The current selection of every mode, so rendering never needs to narrow props. */
export interface CalendarSelection {
  mode: CalendarMode;
  single: Date | null;
  range: DateRange;
  multiple: Date[];
  ranges: DateRange[];
}

export interface DayDisabledRules {
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
  markedDates?: Record<string, MarkedDate>;
}

export interface QuickCell {
  key: string;
  label: string;
  /** Month index (0–11) in the month grid, full year in the year grid */
  value: number;
  selected: boolean;
  disabled: boolean;
}

export interface CalendarHeaderProps {
  label: string;
  spokenLabel: string;
  view: CalendarView;
  enableQuickJump: boolean;
  isArrowDisabled: (direction: ArrowDirection) => boolean;
  onTitlePress: () => void;
  onArrowPress: (direction: ArrowDirection) => void;
  renderArrow?: CalendarBaseProps['renderArrow'];
  theme: Theme;
  slots?: SlotStyles<CalendarSlot>;
}

export interface DayGridProps {
  /** What the grid is called: its month */
  label: string;
  /** More than one day can be chosen */
  multiple?: boolean;
  weeks: DayState[][];
  minDate?: Date;
  maxDate?: Date;
  /** Turns to the month or week `date` is in, for the arrow keys */
  onShowDate: (date: Date) => void;
  showOutsideDays: boolean;
  hasRangeEnd: boolean;
  dayHeight: number;
  locale?: Locale;
  renderDay?: CalendarBaseProps['renderDay'];
  onDayPress: (date: Date) => void;
  theme: Theme;
  slots?: SlotStyles<CalendarSlot>;
}

/** A range's band through one week, from and to where, 0 to 1 across it in reading order. */
export interface BandSpan {
  start: number;
  end: number;
}

export interface WeekdayRowProps {
  weekdays: Weekday[];
  theme: Theme;
  slots?: SlotStyles<CalendarSlot>;
}

export interface DayCellProps {
  grid: FocusGrid;
  state: DayState;
  hidden: boolean;
  /** One marker glides behind the chosen day, so the day itself isn't filled */
  marked: boolean;
  /** More than one day can be chosen, so pressing a chosen one does something */
  multiple: boolean;
  height: number;
  locale?: Locale;
  renderDay?: CalendarBaseProps['renderDay'];
  onSelect: (date: Date) => void;
  theme: Theme;
  slots?: SlotStyles<CalendarSlot>;
}

export interface RangePresetsProps {
  presets: DateRangePreset[];
  range: DateRange;
  rules: RangeRules;
  isDisabled: (day: Date) => boolean;
  onSelect: (range: DateRange) => void;
  theme?: DeepPartial<Theme>;
  listProps?: RangePresetsListProps;
}

export interface QuickGridProps {
  /** What the grid is called: the year, or the years */
  label: string;
  cells: QuickCell[];
  height: number;
  onSelect: (value: number) => void;
  theme: Theme;
  slots?: SlotStyles<CalendarSlot>;
}
