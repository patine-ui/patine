<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/calendar

**Calendar**
```ts
locale?: Locale
minDate?: Date
maxDate?: Date
isDateDisabled?: (date: Date) => boolean
firstDayOfWeek?: number
markedDates?: Record<string, MarkedDate>
initialMonth?: Date
onMonthChange?: (month: Date) => void
showOutsideDays?: boolean
fixedWeeks?: boolean
enableSwipe?: boolean
enableQuickJump?: boolean
weekdayFormat?: 'short' | 'narrow'
showWeekdays?: boolean
formatTitle?: (month: Date, locale?: Locale) => string
renderDay?: (state: DayState, theme: Theme) => React.ReactNode
renderArrow?: (direction: ArrowDirection, disabled: boolean) => React.ReactNode
yearRange?: [number, number]
dayHeight?: number
mode?: 'single' | 'range' | 'multiple' | 'ranges'
value?: Date | null | DateRange | Date[] | DateRange[]
defaultValue?: Date | null | DateRange | Date[] | DateRange[]
onValueChange?: (date: Date) => void | (range: DateRange) => void | (dates: Date[]) => void | (ranges: DateRange[]) => void
presets?: DateRangePreset[]
presetsProps?: RangePresetsListProps
minRangeDays?: number
maxRangeDays?: number
allowSingleDayRange?: boolean
maxSelections?: number
maxRanges?: number
```

**ExpandableCalendar**
```ts
value?: Date | null
defaultValue?: Date | null
onValueChange?: (date: Date) => void
renderArrow?: (direction: ArrowDirection, disabled: boolean) => React.ReactNode
locale?: Locale
minDate?: Date
maxDate?: Date
isDateDisabled?: (date: Date) => boolean
firstDayOfWeek?: number
markedDates?: Record<string, MarkedDate>
enableSwipe?: boolean
weekdayFormat?: 'short' | 'narrow'
showWeekdays?: boolean
renderDay?: (state: DayState, theme: Theme) => React.ReactNode
dayHeight?: number
onWeekChange?: (weekStart: Date) => void
showHeader?: boolean
expanded?: boolean
defaultExpanded?: boolean
onExpandedChange?: (expanded: boolean) => void
initialDate?: Date
onMonthChange?: (month: Date) => void
formatTitle?: (month: Date, locale?: Locale) => string
```

**WeekStrip**
```ts
renderArrow?: (direction: ArrowDirection, disabled: boolean) => React.ReactNode
locale?: Locale
minDate?: Date
maxDate?: Date
isDateDisabled?: (date: Date) => boolean
firstDayOfWeek?: number
markedDates?: Record<string, MarkedDate>
enableSwipe?: boolean
weekdayFormat?: 'short' | 'narrow'
showWeekdays?: boolean
renderDay?: (state: DayState, theme: Theme) => React.ReactNode
dayHeight?: number
value?: Date | null
defaultValue?: Date | null
onValueChange?: (date: Date) => void
initialWeek?: Date
onWeekChange?: (weekStart: Date) => void
showHeader?: boolean
formatTitle?: (weekStart: Date, locale?: Locale) => string
```

Functions
```ts
getRangePresets: (today?: Date, words?: { previous: string; next: string; expand: string; collapse: string; presets: string; today: string; yesterday: string; last7Days: string; last30Days: string; thisMonth: string; lastMonth: string; }) => DateRangePreset[]
```

Types
```ts
interface MarkedDate { dots?: string[]; disabled?: boolean; label?: string; textColor?: string }
interface DayState { date: Date; selected: boolean; rangeStart: boolean; rangeEnd: boolean; inRange: boolean; ranged: boolean; today: boolean; disabled: boolean; outside: boolean; marking?: MarkedDate }
type ArrowDirection = 'next' | 'prev';
interface DateRange { start: Date | null; end: Date | null }
interface DateRangePreset { label: string; start: Date; end: Date }
```
