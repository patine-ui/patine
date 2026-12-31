<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/date

**DatePicker**
```ts
display?: 'calendar' | 'wheel'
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
value?: Date | null | DateRange | Date[] | DateRange[] | Date
defaultValue?: Date | null | DateRange | Date[] | DateRange[] | Date
onValueChange?: (date: Date) => void | (range: DateRange) => void | (dates: Date[]) => void | (ranges: DateRange[]) => void
presets?: DateRangePreset[]
presetsProps?: RangePresetsListProps
minRangeDays?: number
maxRangeDays?: number
allowSingleDayRange?: boolean
maxSelections?: number
maxRanges?: number
onValueChanging?: (date: Date) => void
order?: DatePart[]
monthFormat?: 'numeric' | 'short' | 'long'
loop?: boolean
itemHeight?: number
visibleItems?: number
variant?: 'flat' | '3d'
```

**DatePickerField**
```ts
display?: 'calendar' | 'wheel'
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
autoComplete?: InputProps['autoComplete']
renderArrow?: (direction: ArrowDirection, disabled: boolean) => React.ReactNode
initialMonth?: Date
onMonthChange?: (month: Date) => void
showOutsideDays?: boolean
fixedWeeks?: boolean
enableQuickJump?: boolean
formatTitle?: (month: Date, locale?: Locale) => string
yearRange?: [number, number]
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
mode?: 'single' | 'range' | 'multiple' | 'ranges'
wheelProps?: Partial<DateWheelPickerProps>
confirmOnSelect?: boolean
typeable?: boolean
value?: V | null
defaultValue?: V | null
onValueChange?: (value: V | null) => void
label?: string
placeholder?: string
displayValue?: string
disabled?: boolean
clearable?: boolean
renderTrigger?: (info: PickerFieldTriggerInfo) => React.ReactNode
renderChevron?: (info: ChevronInfo) => React.ReactNode
presentation?: 'auto' | 'bottomSheet' | 'modal' | 'dropdown' | 'inline'
error?: FieldError
helperText?: string
required?: boolean
name?: string
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
presets?: DateRangePreset[]
presetsProps?: RangePresetsListProps
minRangeDays?: number
maxRangeDays?: number
allowSingleDayRange?: boolean
maxSelections?: number
maxRanges?: number
```

**DatePickerSheet**
```ts
onConfirm: (date: Date) => void | (range: DateRange) => void | (dates: Date[]) => void | (ranges: DateRange[]) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
renderArrow?: (direction: ArrowDirection, disabled: boolean) => React.ReactNode
initialMonth?: Date
onMonthChange?: (month: Date) => void
showOutsideDays?: boolean
fixedWeeks?: boolean
enableQuickJump?: boolean
formatTitle?: (month: Date, locale?: Locale) => string
yearRange?: [number, number]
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
mode?: 'single' | 'range' | 'multiple' | 'ranges'
value?: Date | null | DateRange | Date[] | DateRange[]
display?: 'calendar' | 'wheel'
wheelProps?: Partial<DateWheelPickerProps>
confirmOnSelect?: boolean
typeable?: boolean
autoComplete?: InputProps['autoComplete']
presets?: DateRangePreset[]
presetsProps?: RangePresetsListProps
minRangeDays?: number
maxRangeDays?: number
allowSingleDayRange?: boolean
maxSelections?: number
maxRanges?: number
```

**DateWheelPicker**
```ts
value?: Date
defaultValue?: Date
onValueChange?: (date: Date) => void
onValueChanging?: (date: Date) => void
locale?: Locale
minDate?: Date
maxDate?: Date
order?: DatePart[]
monthFormat?: 'numeric' | 'short' | 'long'
yearRange?: [number, number]
loop?: boolean
itemHeight?: number
visibleItems?: number
variant?: 'flat' | '3d'
```

Import these types from `patine-ui`, not from this path: MarkedDate, DayState, DateRange, DateRangePreset, PickerFieldTriggerInfo, FieldError, ChevronInfo.

Types
```ts
interface MarkedDate { dots?: string[]; disabled?: boolean; label?: string; textColor?: string }
interface DayState { date: Date; selected: boolean; rangeStart: boolean; rangeEnd: boolean; inRange: boolean; ranged: boolean; today: boolean; disabled: boolean; outside: boolean; marking?: MarkedDate }
type ArrowDirection = 'next' | 'prev';
interface DateRange { start: Date | null; end: Date | null }
interface DateRangePreset { label: string; start: Date; end: Date }
type DatePart = 'day' | 'month' | 'year';
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
interface ChevronInfo { open: boolean; theme: Theme }
```
