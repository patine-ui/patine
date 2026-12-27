<!-- Written by packages/mcp/scripts/skill.js. Do not edit. -->

# patine-ui/time

**TimePicker**
```ts
value?: Date
defaultValue?: Date
onValueChange?: (date: Date) => void
onValueChanging?: (date: Date) => void
display?: 'list' | 'input' | 'wheel' | 'dial'
format?: 'auto' | '12h' | '24h'
locale?: Locale
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
minTime?: Date
maxTime?: Date
loop?: boolean
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
separator?: React.ReactNode
itemHeight?: number
visibleItems?: number
variant?: 'flat' | '3d'
```

**TimePickerField**
```ts
variant?: 'flat' | '3d'
separator?: React.ReactNode
display?: 'list' | 'input' | 'wheel' | 'dial'
title?: React.ReactNode
loop?: boolean
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
onValueChanging?: (date: Date) => void
locale?: Locale
itemHeight?: number
visibleItems?: number
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
minTime?: Date
maxTime?: Date
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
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
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
```

**TimePickerSheet**
```ts
onConfirm: (date: Date) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
variant?: 'flat' | '3d'
separator?: React.ReactNode
display?: 'list' | 'input' | 'wheel' | 'dial'
loop?: boolean
onValueChanging?: (date: Date) => void
locale?: Locale
itemHeight?: number
visibleItems?: number
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
minTime?: Date
maxTime?: Date
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
value?: Date
```

**TimeRangePicker**
```ts
variant?: 'flat' | '3d'
separator?: React.ReactNode
display?: 'list' | 'input' | 'wheel' | 'dial'
loop?: boolean
locale?: Locale
itemHeight?: number
visibleItems?: number
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
minTime?: Date
maxTime?: Date
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
minDuration?: number
maxDuration?: number
allowOvernight?: boolean
value?: TimeRange
defaultValue?: TimeRange
onValueChange?: (range: TimeRange) => void
startLabel?: string
endLabel?: string
```

**TimeRangePickerField**
```ts
variant?: 'flat' | '3d'
separator?: React.ReactNode
display?: 'list' | 'input' | 'wheel' | 'dial'
title?: React.ReactNode
loop?: boolean
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
locale?: Locale
itemHeight?: number
visibleItems?: number
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
minTime?: Date
maxTime?: Date
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
minDuration?: number
maxDuration?: number
allowOvernight?: boolean
startLabel?: string
endLabel?: string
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
open?: boolean
defaultOpen?: boolean
onOpenChange?: (open: boolean) => void
```

**TimeRangePickerSheet**
```ts
onConfirm: (range: TimeRange) => void
title?: React.ReactNode
confirmLabel?: string
cancelLabel?: string
showCancel?: boolean
presentation?: 'auto' | 'bottomSheet' | 'modal'
sheetProps?: Partial<Omit<BottomSheetProps, keyof TriggeredOpenProps | 'trigger' | 'children'>>
open?: boolean
onOpenChange?: (open: boolean) => void
variant?: 'flat' | '3d'
separator?: React.ReactNode
display?: 'list' | 'input' | 'wheel' | 'dial'
loop?: boolean
locale?: Locale
itemHeight?: number
visibleItems?: number
format?: 'auto' | '12h' | '24h'
minuteInterval?: number
showSeconds?: boolean
secondInterval?: number
minTime?: Date
maxTime?: Date
padHours?: boolean
dayPeriodLabels?: [string, string]
dayPeriodFirst?: boolean
minDuration?: number
maxDuration?: number
allowOvernight?: boolean
startLabel?: string
endLabel?: string
value?: TimeRange
```

Functions
```ts
formatTimeRange: (range: TimeRange, options?: TimeFormatOptions) => string
getTimeRangeSeconds: ({ start, end }: TimeRange) => number
```

Import these types from their own path:
```ts
import type { PickerFieldTriggerInfo, FieldError, ChevronInfo } from 'patine-ui/sheet';
```

Types
```ts
interface PickerFieldTriggerInfo { open: () => void; displayValue: string; disabled: boolean; error?: FieldError }
type FieldError = string | boolean;
interface ChevronInfo { open: boolean; theme: Theme }
interface TimeRange { start: Date; end: Date }
type TimeFormatOptions = Pick<TimeOptions, 'format' | 'locale' | 'showSeconds'>;
type TimeOptions = Omit< TimePickerProps, 'value' | 'defaultValue' | 'onValueChange' | 'itemHeight' | 'visibleItems' | 'variant' | 'style' | 'styles' | 'theme' | 'display' >;
```
